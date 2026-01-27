"use client";
import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  Video,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { supabase } from "@/services/supabaseClient";

// ============================================
// API FUNCTIONS - REPLACE WITH YOUR API CALLS
// ============================================

const fetchInterviewDetails = async (interviewId) => {
  let { data: Interviews, error } = await supabase
    .from("Interviews")
    .select("jobPosition,jobDescription,duration,type")
    .eq("interview_id", interviewId);
  return Interviews[0];
};

const fetchAvailableDates = async (interviewId) => {
  // TODO: Replace with your actual API call
  return new Promise((resolve) => {
    setTimeout(() => {
      const dates = [];
      const today = new Date();

      // Generate 9 dates including weekends
      for (let i = 1; i <= 9; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        dates.push(date);
      }

      resolve(dates);
    }, 300);
  });
};

const fetchAvailableTimeSlots = async (interviewId, date) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const slots = [];

      // Generate full 24-hour slots (00:00 → 23:30)
      for (let hour = 0; hour < 24; hour++) {
        slots.push(`${hour.toString().padStart(2, "0")}:00`);
        slots.push(`${hour.toString().padStart(2, "0")}:30`);
      }

      resolve(slots);
    }, 300);
  });
};

const scheduleInterview = async (interviewId, date, time, token) => {
  const res = await fetch("/api/schedule-interview", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      interviewId,
      date: date.toISOString().split("T")[0], // yyyy-mm-dd
      scheduledTime: time,
      token,
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to schedule interview");
  }

  return res.json();
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function InterviewSchedulePage() {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [interviewData, setInterviewData] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const { interview_id: interviewId } = useParams();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  // Load interview details and available dates on mount
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setIsLoading(true);
        const [interview, dates] = await Promise.all([
          fetchInterviewDetails(interviewId),
          fetchAvailableDates(interviewId),
        ]);

        setInterviewData(interview);
        setAvailableDates(dates);
      } catch (error) {
        console.error("Error loading interview data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, [interviewId]);

  // Load time slots when date is selected
  useEffect(() => {
    if (selectedDate) {
      const loadTimeSlots = async () => {
        try {
          setLoadingSlots(true);
          setSelectedTime(null);
          const slots = await fetchAvailableTimeSlots(
            interviewId,
            selectedDate,
          );
          setTimeSlots(slots);
        } catch (error) {
          console.error("Error loading time slots:", error);
        } finally {
          setLoadingSlots(false);
        }
      };

      loadTimeSlots();
    }
  }, [selectedDate, interviewId]);

  const handleSubmit = async () => {
    if (!selectedDate || !selectedTime) return;

    try {
      setIsSubmitting(true);

      const data = await scheduleInterview(
        interviewId,
        selectedDate,
        selectedTime,
        token,
      );
      if (data?.success === true) {
        setIsSuccess(true);
      } else {
        throw new Error(data?.message || "Scheduling failed");
      }
    } catch (error) {
      console.error(error);
      alert("Failed to schedule interview");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading interview details...</p>
        </div>
      </div>
    );
  }

  // Success state
  if (isSuccess) {
    return (
      <div className="h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 md:p-12 text-center max-w-2xl w-full">
          <div className="flex justify-center mb-6">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle className="h-16 w-16 text-green-600" />
            </div>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Interview Scheduled Successfully!
          </h1>

          <p className="text-gray-600 text-lg mb-8">
            Your interview has been confirmed. You'll receive a confirmation
            email shortly with all the details.
          </p>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 mb-8 text-left">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              Interview Details
            </h3>

            <div className="space-y-3 text-gray-700">
              <div className="flex items-start gap-3">
                <Video className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">{interviewData?.jobPosition}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-gray-400 flex-shrink-0" />
                <span>{formatDate(selectedDate)}</span>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-gray-400 flex-shrink-0" />
                <span>
                  {selectedTime} {interviewData?.duration}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Video className="h-5 w-5 text-gray-400 flex-shrink-0" />
                <span>AI Interview</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main scheduling interface
  return (
    <div className="h-screen bg-gradient-to-b from-blue-50 to-white overflow-hidden text-sm">
      <div className="h-full flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-5xl h-[calc(100vh-2rem)] flex flex-col overflow-hidden">
          {/* Header Section */}
          <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-start gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg p-3 flex-shrink-0">
                <Video className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Schedule Your Interview
                </h1>
                <p className="text-gray-600">{interviewData?.jobPosition}</p>
                <p className="text-sm text-gray-500 mt-1">
                  Duration: {interviewData?.duration} • Type: AI Interview
                </p>
              </div>
            </div>
          </div>

          {/* Main Content - Fixed height with internal scrolling */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="grid lg:grid-cols-2 gap-6 h-full max-h-[calc(100vh-18rem)]">
              {/* Date Selection */}
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-200 flex flex-col h-full min-h-0">
                <div className="flex items-center gap-3 mb-5">
                  <div className="bg-blue-100 rounded-lg p-2">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Select Date
                  </h2>
                </div>

                <div className="grid grid-cols-3 gap-2 flex-1">
                  {availableDates.map((date, index) => {
                    const isSelected =
                      selectedDate &&
                      date.toDateString() === selectedDate.toDateString();
                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedDate(date)}
                        className={`p-3 rounded-lg border-2 transition-all text-center flex flex-col items-center justify-center ${
                          isSelected
                            ? "border-blue-600 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-md"
                            : "border-gray-200 hover:border-blue-300 hover:bg-white"
                        }`}
                      >
                        <div
                          className={`text-xs font-medium ${isSelected ? "text-blue-600" : "text-gray-500"}`}
                        >
                          {date.toLocaleDateString("en-US", {
                            weekday: "short",
                          })}
                        </div>
                        <div
                          className={`text-xl font-bold mt-1 ${isSelected ? "text-blue-600" : "text-gray-900"}`}
                        >
                          {date.getDate()}
                        </div>
                        <div
                          className={`text-xs mt-0.5 ${isSelected ? "text-blue-600" : "text-gray-500"}`}
                        >
                          {date.toLocaleDateString("en-US", { month: "short" })}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Selection */}
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-200 flex flex-col h-full min-h-0">
                <div className="flex items-center gap-3 mb-5">
                  <div className="bg-blue-100 rounded-lg p-2">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Select Time
                  </h2>
                </div>

                {!selectedDate ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400">
                    <Calendar className="h-10 w-10 mb-3" />
                    <p className="text-sm">Please select a date first</p>
                  </div>
                ) : loadingSlots ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <Loader2 className="h-8 w-8 text-blue-600 animate-spin mb-3" />
                    <p className="text-sm text-gray-600">
                      Loading available times...
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto pr-1">
                    <div className="grid grid-cols-2 gap-2">
                      {timeSlots.map((time, index) => {
                        const isSelected = selectedTime === time;
                        return (
                          <button
                            key={index}
                            onClick={() => setSelectedTime(time)}
                            className={`p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                              isSelected
                                ? "border-blue-600 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 shadow-md"
                                : "border-gray-200 hover:border-blue-300 hover:bg-white text-gray-700"
                            }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer - Submit Button */}
          <div className="p-6 border-t bg-gray-50">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="text-sm text-gray-600">
                {selectedDate && selectedTime ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-medium text-gray-900">Selected:</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      {formatDate(selectedDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4 text-blue-600" />
                      {selectedTime}
                    </span>
                  </div>
                ) : (
                  <span>Please select a date and time to continue</span>
                )}
              </div>

              <button
                onClick={handleSubmit}
                disabled={!selectedDate || !selectedTime || isSubmitting}
                className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                  !selectedDate || !selectedTime || isSubmitting
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Scheduling...
                  </>
                ) : (
                  <>
                    Confirm Interview
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
