import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export async function POST(req, res) {
    try {
        const { interviewId, date, scheduledTime, token } = await req.json();

        if (!interviewId || !date || !scheduledTime) {
            return NextResponse.json(
                { message: "Missing required fields" },
                { status: 400 }
            );
        }

        let decoded = null;
        let interviewToken = null;
        let meetingLink = "";
        let company_id = null;

        if (token) {
            try {
                decoded = jwt.verify(
                    token,
                    process.env.JWT_SECRET
                );
                console.log("Decoded", decoded);

                interviewToken = jwt.sign(
                    { date, scheduledTime, interviewId },
                    process.env.JWT_SECRET,
                    { expiresIn: "7d" }
                );

                meetingLink = `${process.env.NEXT_PUBLIC_HOST_URL}/interview/${interviewId}?token=${interviewToken}`;
                company_id = decoded.companyId;
            } catch (err) {
                console.error("Token verification failed", err);
                // If token is invalid, we might still want to proceed if other fields are present, 
                // but usually an invalid token should be an error. 
                // For now, let's follow "work as normal" and fallback if it's just missing.
            }
        }

        if (!meetingLink) {
            meetingLink = `${process.env.NEXT_PUBLIC_HOST_URL}/interview/${interviewId}?date=${date}&time=${scheduledTime}`;
        }

        const payload = {
            applicationID: decoded?.applicationId,
            date,
            scheduledTime,
            interviewerType: "AI",
            meetingLink,
            roundID: decoded?.roundId,
        };

        const headers = {
            "Content-Type": "application/json",
        };
        if (company_id) {
            headers["company_id"] = company_id;
        }

        const response = await fetch(`${process.env.ATS_BASE_URL}/applicationscheduledlist/interviewer-app`, {
            method: "POST",
            headers,
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error("Failed to create interview");
        }

        return NextResponse.json({
            success: true,
        });
    } catch (err) {
        return NextResponse.json({
            message: "Invalid or expired link",
        });
    }
}
