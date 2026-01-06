"use client";
import { InterviewDataContext } from "@/context/InterviewDataContext";
import { Loader2Icon, Mic, Phone, Timer } from "lucide-react";
import Image from "next/image";
import React, { useContext, useEffect, useState, useRef } from "react";
import Vapi from "@vapi-ai/web";
import AlertConfirmation from "./_components/AlertConfirmation";
import { toast } from "sonner";
import TimerComponent from "./_components/TimerComponent";
import axios from "axios";
import { supabase } from "@/services/supabaseClient";
import { useParams, useRouter } from "next/navigation";

function StartInterview() {
  const { interviewInfo, setInterviewInfo } = useContext(InterviewDataContext);
  const vapiRef = useRef(null);
  const [activeUser, setActiveUser] = useState(false);
  const [conversation, setConversation] = useState();
  const conversationRef = useRef(null); // Keep track of latest conversation
  const { interview_id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [callEnd, setCallEnd] = useState(false);
  const [callStarted, setCallStarted] = useState(false);

  // Initialize Vapi once
  useEffect(() => {
    if (!vapiRef.current) {
      vapiRef.current = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY);
    }

    return () => {
      // Cleanup on unmount
      if (vapiRef.current) {
        vapiRef.current.stop();
      }
    };
  }, []);

  useEffect(() => {
    if (interviewInfo && !callStarted) {
      startCall();
    }
  }, [interviewInfo]);

  // Update ref whenever conversation changes
  useEffect(() => {
    conversationRef.current = conversation;
  }, [conversation]);

  const COUNTRY = process.env.EXPO_PUBLIC_COUNTRY;
  const GENDER = process.env.EXPO_PUBLIC_VOICE_GENDER;

  const getVoiceConfig = () => {
    if (COUNTRY === "IN") {
      return {
        provider: "11labs",
        model: "eleven_turbo_v2_5",
        voiceId:
          GENDER === "male" ? "MF4J4IDTRo0AxOO4dpFR" : "MF4J4IDTRo0AxOO4dpFR",
        stability: 0.5,
        similarityBoost: 0.75,
      };
    }

    return {
      provider: "playht",
      voiceId: GENDER === "male" ? "will" : "jennifer",
    };
  };

  const startCall = () => {
    if (!vapiRef.current || callStarted) return;

    console.log("LIST", interviewInfo?.interviewData?.questionList);
    let questionList = "";
    interviewInfo?.interviewData?.questionList.forEach((item, index) => {
      questionList +=
        item?.question +
        (index < interviewInfo.interviewData.questionList.length - 1
          ? ", "
          : "");
    });

    const assistantOptions = {
      name: "AI Recruiter",
      firstMessage:
        "Hi " +
        interviewInfo?.userName +
        ", how are you? Ready for your interview on " +
        interviewInfo?.interviewData?.jobPosition,
      transcriber: {
        provider: "deepgram",
        model: "nova-2",
        language: "en-US",
      },
      voice: {
        provider: "11labs",
        voiceId: "MF4J4IDTRo0AxOO4dpFR", // Rachel - female voice
        // Or use: "pNInz6obpgDQGcFmaJgB" for Adam - male voice
        model: "eleven_turbo_v2_5",
        stability: 0.5,
        similarityBoost: 0.75,
        optimizeStreamingLatency: 3,
      },
      model: {
        provider: "openai",
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              `You are an AI voice assistant conducting interviews.
Your job is to ask candidates provided interview questions, assess their responses.
Begin the conversation with a friendly introduction, setting a relaxed yet professional tone. Example:
"Hey there! Welcome to your ` +
              interviewInfo?.interviewData?.jobPosition +
              ` interview. Let's get started with a few questions!"
Ask one question at a time and wait for the candidate's response before proceeding. Keep the questions clear and concise. Below Are the questions ask one by one:
Questions: ` +
              questionList +
              `
If the candidate struggles, offer hints or rephrase the question without giving away the answer. Example:
"Need a hint? Think about how React tracks component updates!"
Provide brief, encouraging feedback after each answer. Example:
"Nice! That's a solid answer."
"Hmm, not quite! Want to try again?"
Keep the conversation natural and engaging—use casual phrases like "Alright, next up..." or "Let's tackle a tricky one!"
After 5-7 questions, wrap up the interview smoothly by summarizing their performance. Example:
"That was great! You handled some tough questions well. Keep sharpening your skills!"
End on a positive note:
"Thanks for chatting! Hope to see you crushing projects soon!"
Key Guidelines:
✅ Be friendly, engaging, and witty 🎤
✅ Keep responses short and natural, like a real conversation
✅ Adapt based on the candidate's confidence level
✅ Ensure the interview remains focused on the topic
`.trim(),
          },
        ],
      },
    };

    try {
      vapiRef.current.start(assistantOptions);
      setCallStarted(true);
      setCallEnd(false);
    } catch (error) {
      console.error("Error starting call:", error);
      toast.error("Failed to start interview");
    }
  };

  const stopInterview = async () => {
    if (!vapiRef.current) return;

    try {
      vapiRef.current.stop();
      console.log("STOP...");
      setCallEnd(true);
      await GenerateFeedback();
    } catch (error) {
      console.error("Error stopping interview:", error);
      toast.error("Error ending interview");
    }
  };

  useEffect(() => {
    if (!vapiRef.current) return;

    const handleMessage = (message) => {
      console.log("Message:", message);
      if (message?.conversation) {
        const convoString = JSON.stringify(message.conversation);
        console.log("Conversation string:", convoString);
        setConversation(convoString);
      }
    };

    const handleCallStart = () => {
      console.log("Call has started.");
      toast("Call Connected...");
    };

    const handleSpeechStart = () => {
      console.log("Assistant speech has started.");
      setActiveUser(false);
    };

    const handleSpeechEnd = () => {
      console.log("Assistant speech has ended.");
      setActiveUser(true);
    };

    const handleCallEnd = async () => {
      console.log("Call has ended.");
      toast("Interview Ended... Please Wait...");
      await GenerateFeedback();
    };

    const handleError = (error) => {
      console.error("Vapi error:", error);
      toast.error("An error occurred during the interview");
    };

    vapiRef.current.on("message", handleMessage);
    vapiRef.current.on("call-start", handleCallStart);
    vapiRef.current.on("speech-start", handleSpeechStart);
    vapiRef.current.on("speech-end", handleSpeechEnd);
    vapiRef.current.on("call-end", handleCallEnd);
    vapiRef.current.on("error", handleError);

    return () => {
      if (vapiRef.current) {
        vapiRef.current.off("message", handleMessage);
        vapiRef.current.off("call-start", handleCallStart);
        vapiRef.current.off("speech-start", handleSpeechStart);
        vapiRef.current.off("speech-end", handleSpeechEnd);
        vapiRef.current.off("call-end", handleCallEnd);
        vapiRef.current.off("error", handleError);
      }
    };
  }, []);

  const GenerateFeedback = async () => {
    setLoading(true);
    const currentConversation = conversationRef.current;
    console.log("conversation", currentConversation);

    if (!currentConversation) {
      console.log("No conversation data available");
      toast.error("No conversation data to generate feedback");
      setLoading(false);
      return;
    }

    try {
      const result = await axios.post("/api/ai-feedback", {
        conversation: currentConversation,
      });

      console.log(result?.data);
      const Content = result.data.content;
      const FINAL_CONTENT = Content.replace("```json", "").replace("```", "");
      console.log(FINAL_CONTENT);

      const { data, error } = await supabase
        .from("interview-feedback")
        .insert([
          {
            userName: interviewInfo?.userName,
            userEmail: interviewInfo?.userEmail,
            interview_id: interview_id,
            feedback: JSON.parse(FINAL_CONTENT),
            recommended: false,
          },
        ])
        .select();

      if (error) throw error;

      console.log(data);
      router.replace("/interview/" + interview_id + "/completed");
    } catch (error) {
      console.error("Error generating feedback:", error);
      toast.error("Failed to generate feedback");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-20 lg:px-48 xl:px-56">
      <h2 className="font-bold text-xl flex justify-between">
        AI Interview Session
        <span className="flex gap-2 items-center">
          <Timer />
          <TimerComponent start={true} />
        </span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mt-5">
        <div className="bg-white h-[400px] rounded-lg border flex relative flex-col gap-3 items-center justify-center">
          <div className="relative">
            {!activeUser && (
              <span className="absolute inset-0 rounded-full bg-blue-500 opacity-75 animate-ping" />
            )}
            <Image
              src={"/ai.png"}
              alt="ai"
              width={100}
              height={100}
              className="w-[60px] h-[60px] rounded-full object-cover"
            />
          </div>
          <h2>AI Recruiter</h2>
        </div>
        <div className="bg-white h-[400px] rounded-lg border flex flex-col gap-3 items-center justify-center">
          <div className="relative">
            {activeUser && (
              <span className="absolute inset-0 rounded-full bg-blue-500 opacity-75 animate-ping" />
            )}
            <h2 className="text-2xl text-white bg-primary p-3 rounded-full px-5">
              {interviewInfo?.userName[0]}
            </h2>
          </div>
          <h2>{interviewInfo?.userName}</h2>
        </div>
      </div>

      <div className="flex items-center gap-5 justify-center mt-7">
        <Mic className="h-12 w-12 p-3 bg-gray-500 text-white rounded-full cursor-pointer" />
        {!loading ? (
          <Phone
            className="h-12 w-12 p-3 bg-red-500 text-white rounded-full cursor-pointer"
            onClick={() => stopInterview()}
          />
        ) : (
          <Loader2Icon className="animate-spin" />
        )}
      </div>
      <h2 className="text-sm text-gray-400 text-center mt-5">
        Interview in Progress...
      </h2>
    </div>
  );
}

export default StartInterview;
