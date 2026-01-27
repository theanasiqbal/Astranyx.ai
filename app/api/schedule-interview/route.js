import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export async function POST(req, res) {
    try {
        const { interviewId, date, scheduledTime, token } = await req.json();

        if (!interviewId || !date || !scheduledTime || !token) {
            return NextResponse.json(
                { message: "Missing required fields" },
                { status: 400 }
            );
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );
        console.log("Decoded", decoded)

        const interviewToken = jwt.sign(
            { date, scheduledTime, interviewId },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        const meetingLink = `${process.env.NEXT_PUBLIC_HOST_URL}/interview/${interviewId}?token=${interviewToken}`;

        const payload = {
            applicationID: decoded.applicationId,
            date,
            scheduledTime,
            interviewerType: "AI",
            meetingLink,
            roundID: decoded.roundId,
        };

        const response = await fetch(`${process.env.ATS_BASE_URL}/applicationscheduledlist/interviewer-app`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "company_id": decoded.companyId,
            },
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
