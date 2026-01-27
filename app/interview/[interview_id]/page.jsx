"use client";
import React, { useContext, useEffect, useState } from "react";
import InterviewHeader from "../_components/InterviewHeader";
import Image from "next/image";
import { Clock, Info, Loader2Icon, Video } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/services/supabaseClient";
import { toast } from "sonner";
import { InterviewDataContext } from "@/context/InterviewDataContext";
import moment from "moment";
import { useSearchParams } from "next/navigation";

function Interview() {
  const { interview_id } = useParams();
  console.log(interview_id);
  const [interviewData, setInterviewData] = useState();
  const [userName, setUserName] = useState();
  const [userEmail, setUserEmail] = useState();
  const [loading, setLoading] = useState(false);
  const { interviewInfo, setInterviewInfo } = useContext(InterviewDataContext);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const urlDate = searchParams.get("date");
  const urlTime = searchParams.get("time");

  const [timeLeft, setTimeLeft] = useState("");
  const [canJoin, setCanJoin] = useState(true);
  const [scheduledDateTime, setScheduledDateTime] = useState(null);
  const [hasSchedulingInfo, setHasSchedulingInfo] = useState(false);

  useEffect(() => {
    interview_id && GetInterviewDetails();
  }, [interview_id]);

  const GetInterviewDetails = async () => {
    setLoading(true);
    try {
      let { data: Interviews, error } = await supabase
        .from("Interviews")
        .select("jobPosition,jobDescription,duration,type")
        .eq("interview_id", interview_id);

      if (Interviews?.length == 0) {
        toast("Incorrect Interview Link");
        setLoading(false);
        return;
      }

      setInterviewData(Interviews[0]);

      // Handle Token Decoding or Query Params
      if (token) {
        try {
          // Manual decode base64 payload to avoid jsonwebtoken dependency in browser
          const payloadBase64 = token.split('.')[1];
          if (payloadBase64) {
            const decoded = JSON.parse(atob(payloadBase64));
            if (decoded && decoded.date && decoded.scheduledTime) {
              const startStr = `${decoded.date} ${decoded.scheduledTime}`;
              const startTime = moment(startStr, "YYYY-MM-DD HH:mm");
              if (startTime.isValid()) {
                setScheduledDateTime(startTime);
                setHasSchedulingInfo(true);
                setCanJoin(false); // Initially false until timer check
              }
            }
          }
        } catch (err) {
          console.error("Token decode error", err);
        }
      } else if (urlDate && urlTime) {
        const startStr = `${urlDate} ${urlTime}`;
        const startTime = moment(startStr, "YYYY-MM-DD HH:mm");
        if (startTime.isValid()) {
          setScheduledDateTime(startTime);
          setHasSchedulingInfo(true);
          setCanJoin(false); // Initially false until timer check
        }
      } else {
        // No token, no date/time in URL -> Normal behavior
        setCanJoin(true);
        setHasSchedulingInfo(false);
        setScheduledDateTime(null);
      }

      setLoading(false);
    } catch (e) {
      setLoading(false);
      toast("Incorrect Interview Link");
    }
  };

  useEffect(() => {
    if (!scheduledDateTime) return;

    const interval = setInterval(() => {
      const now = moment();
      const diff = scheduledDateTime.diff(now);

      if (diff <= 5 * 60 * 1000) { // 5 minutes or less
        setCanJoin(true);
        setTimeLeft("");
        if (diff < - (interviewData?.duration || 60) * 60 * 1000) { // After duration
          setTimeLeft("Interview Expired");
          setCanJoin(false);
        }
      } else {
        setCanJoin(false);
        const duration = moment.duration(diff);
        const days = Math.floor(duration.asDays());
        const hours = duration.hours();
        const minutes = duration.minutes();
        const seconds = duration.seconds();

        if (days > 0) {
          setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
        } else {
          setTimeLeft(`${hours > 0 ? hours + "h " : ""}${minutes}m ${seconds}s`);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [scheduledDateTime, interviewData]);

  const onJoinInterview = async () => {
    setLoading(true);
    let { data: Interviews, error } = await supabase
      .from("Interviews")
      .select("*")
      .eq("interview_id", interview_id);

    console.log(Interviews[0]);
    setInterviewInfo({
      userName: userName,
      userEmail: userEmail,
      interviewData: Interviews[0],
    });
    router.push("/interview/" + interview_id + "/start");
    setLoading(false);
  };

  return (
    <div className="px-10 md:px-28 lg:px-48 xl:px-80 mt-7  pb-20">
      <div
        className="flex flex-col items-center
             justify-center border rounded-lg bg-white
             p-7 lg:px-33 xl:px-52  mb-20 pb-15"
      >
        {/* <Image src={'/logo.png'} alt='logo' width={200} height={100}
                    className='w-[140px]'
                /> */}
        <div className="text-2xl font-extrabold tracking-tight leading-none">
          <span className="bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600 bg-clip-text text-transparent">
            Astranyx
          </span>
          <span className="text-muted-foreground">.ai</span>
        </div>
        <h2 className="mt-3">AI-Powered Interview Platform</h2>

        <Image
          src={"/interview.png"}
          alt="interview"
          width={500}
          height={500}
          className="w-[280px] my-6"
        />

        <h2 className="font-bold text-xl ">{interviewData?.jobPosition}</h2>
        <h2 className="flex gap-2 items-center text-gray-500 mt-3">
          <Clock className="h-4 w-4" /> {interviewData?.duration}
        </h2>

        <div className="w-full">
          <h2>Enter your full name</h2>
          <Input
            placeholder="e.g. Jhon Smith"
            onChange={(event) => setUserName(event.target.value)}
          />
        </div>
        <div className="w-full mt-4">
          <h2>Enter your Email</h2>
          <Input
            placeholder="e.g. jhon@gmail.com"
            onChange={(event) => setUserEmail(event.target.value)}
          />
        </div>

        <div className="p-3 bg-blue-100 flex gap-4 rounded-lg mt-6">
          <Info className="text-primary" />
          <div>
            <h2 className="font-bold">Before you begin</h2>
            <ul className="">
              <li className="text-sm text-primary">
                - Test your camera and micrphone
              </li>
              <li className="text-sm text-primary">
                - Ensure you have a stable internet connection
              </li>
              <li className="text-sm text-primary">
                - Find a Quiet place for interview
              </li>
            </ul>
          </div>
        </div>

        <Button
          className={"mt-5 w-full font-bold"}
          disabled={loading || !userName || (!canJoin && hasSchedulingInfo)}
          onClick={() => onJoinInterview()}
        >
          {!hasSchedulingInfo || canJoin ? (
            <>
              <Video /> {loading && <Loader2Icon className="animate-spin" />} Join
              Interview
            </>
          ) : (
            <>
              <Clock className="w-4 h-4 mr-2" />
              {timeLeft ? `Starts in ${timeLeft}` : "Waiting..."}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

export default Interview;
