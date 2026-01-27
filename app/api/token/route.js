import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export async function POST(req, res) {
    try {
        const { token } = await req.json();

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );
        console.log("Decoded", decoded)

        return NextResponse.json({
            applicationId: decoded.applicationId,
            companyId: decoded.companyId,
            roundId: decoded.roundId,
        });
    } catch (err) {
        return NextResponse.json({
            message: "Invalid or expired link",
        });
    }
}
