import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlayIcon,
  PauseIcon,
  StopIcon,
  MicrophoneIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline';

export interface InterviewQuestion {
  id: string;
  question: string;
  category: 'behavioral' | 'technical' | 'situational' | 'general';
  difficulty: 'easy' | 'medium' | 'hard';
  expectedDuration: number; // in seconds
  tips: string[];
  sampleAnswer?: string;
  keywords: string[];
  hint?: string;
}

export interface InterviewSession {
  id: string;
  title: string;
  type: 'practice' | 'mock' | 'assessment';
  questions: InterviewQuestion[];
  duration: number;
  currentQuestionIndex: number;
  responses: InterviewResponse[];
  startTime?: Date;
  endTime?: Date;
  status: 'not-started' | 'in-progress' | 'paused' | 'completed';
}

export interface InterviewResponse {
  questionId: string;
  response: string;
  duration: number;
  confidence: number;
  clarity: number;
  relevance: number;
  keywords: string[];
  feedback: string[];
  score: number;
  recordingUrl?: string;
}

interface InterviewPracticeProps {
  session: InterviewSession;
  onSessionUpdate: (session: InterviewSession) => void;
  onComplete: (session: InterviewSession) => void;
  onSubmitAnswer?: (data: { sessionId: string; questionId: string; answer: string; duration: number }) => Promise<any>;
  enableRecording?: boolean;
  enableAIFeedback?: boolean;
  isSubmitting?: boolean;
  onExit?: () => void;
}

export const InterviewPractice: React.FC<InterviewPracticeProps> = ({
  session,
  onSessionUpdate,
  onComplete,
  onSubmitAnswer,
  enableRecording = true,
  enableAIFeedback = true,
  isSubmitting = false,
  onExit
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [currentResponse, setCurrentResponse] = useState('');
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isListening, setIsListening] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const speechRecognitionRef = useRef<any>(null);

  const currentQuestion = session.questions[session.currentQuestionIndex];
  const isLastQuestion = session.currentQuestionIndex === session.questions.length - 1;

  useEffect(() => {
    if (session.status === 'in-progress' && !isPaused) {
      timerRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [session.status, isPaused]);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      speechRecognitionRef.current = new SpeechRecognition();
      speechRecognitionRef.current.continuous = true;
      speechRecognitionRef.current.interimResults = true;
      speechRecognitionRef.current.lang = 'en-US';

      speechRecognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setCurrentResponse(prev => prev + ' ' + finalTranscript);
        }
      };

      speechRecognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      speechRecognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.stop();
      }
    };
  }, []);

  const startSession = () => {
    const updatedSession = {
      ...session,
      status: 'in-progress' as const,
      startTime: new Date()
    };
    onSessionUpdate(updatedSession);
    setTimeElapsed(0);
  };

  const pauseSession = () => {
    setIsPaused(true);
    if (isListening) {
      stopListening();
    }
  };

  const resumeSession = () => {
    setIsPaused(false);
  };

  const startListening = () => {
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.start();
      setIsListening(true);
    }
  };

  const stopListening = () => {
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const submitResponse = async () => {
    console.log('🔵 Submit Response - Current Question Index:', session.currentQuestionIndex);
    console.log('🔵 Is Last Question:', isLastQuestion);

    // Stop listening
    if (isListening) stopListening();

    if (!currentQuestion) return;

    // Generate AI feedback (mock implementation)
    const feedback = await generateAIFeedback(currentQuestion, currentResponse);

    const response: InterviewResponse = {
      questionId: currentQuestion.id,
      response: currentResponse,
      duration: timeElapsed,
      confidence: feedback.confidence,
      clarity: feedback.clarity,
      relevance: feedback.relevance,
      keywords: feedback.keywords,
      feedback: feedback.feedback,
      score: feedback.score
    };

    // Clear the current response
    setCurrentResponse('');

    // Check if this is the last question
    if (isLastQuestion) {
      console.log('🟢 Last question - completing session');
      // Update session with the response and complete
      const finalSession = {
        ...session,
        responses: [...session.responses, response]
      };
      onSessionUpdate(finalSession);

      // Complete the session
      setTimeout(() => {
        completeSession();
      }, 100);
    } else {
      console.log('🟢 Moving to next question:', session.currentQuestionIndex + 1);
      // Update session with response AND move to next question in a single update
      const nextSession = {
        ...session,
        responses: [...session.responses, response],
        currentQuestionIndex: session.currentQuestionIndex + 1
      };
      console.log('🟢 Next Session:', nextSession);
      onSessionUpdate(nextSession);
    }
  };

  const nextQuestion = () => {
    if (isLastQuestion) {
      completeSession();
    } else {
      const updatedSession = {
        ...session,
        currentQuestionIndex: session.currentQuestionIndex + 1
      };
      onSessionUpdate(updatedSession);
    }
  };

  const previousQuestion = () => {
    if (session.currentQuestionIndex > 0) {
      const updatedSession = {
        ...session,
        currentQuestionIndex: session.currentQuestionIndex - 1
      };
      onSessionUpdate(updatedSession);
    }
  };

  const completeSession = () => {
    const updatedSession = {
      ...session,
      status: 'completed' as const,
      endTime: new Date()
    };
    onSessionUpdate(updatedSession);
    onComplete(updatedSession);
  };

  const generateAIFeedback = async (question: InterviewQuestion, response: string) => {
    // Mock AI feedback generation
    await new Promise(resolve => setTimeout(resolve, 1000));

    const keywords = question.keywords.filter(keyword => 
      response.toLowerCase().includes(keyword.toLowerCase())
    );

    const confidence = Math.random() * 40 + 60; // 60-100
    const clarity = Math.random() * 30 + 70; // 70-100
    const relevance = keywords.length / question.keywords.length * 100;
    const score = (confidence + clarity + relevance) / 3;

    const feedback = [
      'Good use of specific examples',
      'Consider providing more quantifiable results',
      'Strong communication skills demonstrated'
    ];

    return {
      confidence,
      clarity,
      relevance,
      keywords,
      feedback,
      score
    };
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (session.status === 'not-started') {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <div className="text-center">
            <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-6">
              <PlayIcon className="h-8 w-8 text-primary-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{session.title}</h2>
            <p className="text-gray-600 mb-6">
              Ready to start your interview practice session? This session contains {session.questions.length} questions
              and should take approximately {Math.round(session.duration / 60)} minutes.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Questions</h3>
                <p className="text-2xl font-bold text-primary-600">{session.questions.length}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Duration</h3>
                <p className="text-2xl font-bold text-primary-600">{Math.round(session.duration / 60)}m</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Type</h3>
                <p className="text-2xl font-bold text-primary-600 capitalize">{session.type}</p>
              </div>
            </div>

            <button
              onClick={startSession}
              className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2 mx-auto"
            >
              <PlayIcon className="h-5 w-5" />
              <span>Start Interview</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back Button */}
      {onExit && (
        <button
          onClick={onExit}
          className="flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors group"
        >
          <ArrowLeftIcon className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Exit Interview</span>
        </button>
      )}

      {/* Session Type Badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className={`px-4 py-2 rounded-full text-sm font-bold ${
            session.type === 'mock'
              ? 'bg-gradient-to-r from-secondary-500 to-secondary-600 text-white'
              : 'bg-gradient-to-r from-primary-500 to-primary-600 text-white'
          }`}>
            {session.type === 'mock' ? '🎯 Mock Interview' : '⚡ Quick Practice'}
          </span>
          <span className="text-sm text-gray-500">
            {session.type === 'mock' ? '~45 minutes • Comprehensive' : '~15 minutes • Fast-paced'}
          </span>
        </div>
      </div>

      {/* Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{session.title}</h2>
            <p className="text-gray-600">
              Question {session.currentQuestionIndex + 1} of {session.questions.length}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-gray-600">
              <ClockIcon className="h-5 w-5" />
              <span className="font-mono">{formatTime(timeElapsed)}</span>
            </div>
            <div className="flex space-x-2">
              {!isPaused ? (
                <button
                  onClick={pauseSession}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <PauseIcon className="h-4 w-4" />
                  <span>Pause</span>
                </button>
              ) : (
                <button
                  onClick={resumeSession}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <PlayIcon className="h-4 w-4" />
                  <span>Resume</span>
                </button>
              )}
              <button
                onClick={completeSession}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
              >
                <StopIcon className="h-4 w-4" />
                <span>End</span>
              </button>
            </div>
          </div>
        </div>

        {/* Progress Bar - Based on Time Elapsed */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Time Progress</span>
            <span className="text-sm text-gray-600">
              {Math.min(Math.round((timeElapsed / session.duration) * 100), 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                timeElapsed > session.duration
                  ? 'bg-red-600'
                  : timeElapsed > session.duration * 0.8
                  ? 'bg-yellow-600'
                  : 'bg-primary-600'
              }`}
              style={{ width: `${Math.min((timeElapsed / session.duration) * 100, 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-gray-500">
              {formatTime(timeElapsed)} / {formatTime(session.duration)}
            </span>
            <span className="text-xs text-gray-500">
              Questions: {session.currentQuestionIndex + 1} / {session.questions.length}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Question Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current Question */}
          {currentQuestion && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center space-x-2 mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                currentQuestion.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                currentQuestion.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {currentQuestion.difficulty}
              </span>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 capitalize">
                {currentQuestion.category}
              </span>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {currentQuestion.question}
            </h3>

            {/* AI Hint */}
            {currentQuestion.hint && (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <LightBulbIcon className="h-5 w-5 text-yellow-400" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-yellow-700">
                      <span className="font-medium">Hint:</span> {currentQuestion.hint}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Response Area */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Response
                </label>
                <textarea
                  value={currentResponse}
                  onChange={(e) => setCurrentResponse(e.target.value)}
                  placeholder="Type your response here or use voice recording..."
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  disabled={isPaused}
                />
              </div>

              {/* Voice Input Control */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={isListening ? stopListening : startListening}
                    disabled={isPaused}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                      isListening
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-gray-600 hover:bg-gray-700 text-white'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <MicrophoneIcon className="h-4 w-4" />
                    <span>{isListening ? 'Stop Listening' : 'Start Voice Input'}</span>
                  </button>
                </div>

                <div className="flex items-center space-x-2">
                  {session.currentQuestionIndex > 0 && (
                    <button
                      onClick={previousQuestion}
                      className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <ArrowLeftIcon className="h-4 w-4" />
                      <span>Previous</span>
                    </button>
                  )}

                  <button
                    onClick={async () => {
                      try {
                        await submitResponse();
                      } catch (error) {
                        console.error('Error submitting response:', error);
                      }
                    }}
                    disabled={!currentResponse.trim() || isPaused}
                    className="flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>Submit & Continue</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
          )}
        </div>

        {/* Info Panel */}
        <div className="space-y-6">
          {/* Session Info */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Session Info</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Questions Completed</span>
                <span className="font-medium">{session.responses.length} / {session.questions.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Time Elapsed</span>
                <span className="font-medium font-mono">{formatTime(timeElapsed)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Expected Duration</span>
                <span className="font-medium">{formatTime(currentQuestion?.expectedDuration || 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Status</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  session.status === 'in-progress' ? 'bg-green-100 text-green-800' :
                  session.status === 'paused' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {session.status.replace('-', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Keywords to Include */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Key Topics to Cover</h3>
            <div className="flex flex-wrap gap-2">
              {currentQuestion?.keywords?.map((keyword, index) => (
                <span
                  key={index}
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    currentResponse.toLowerCase().includes(keyword.toLowerCase())
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {keyword}
                  {currentResponse.toLowerCase().includes(keyword.toLowerCase()) && (
                    <CheckCircleIcon className="h-3 w-3 inline ml-1" />
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
