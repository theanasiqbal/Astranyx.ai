import Image from "next/image";
import React from "react";

function InterviewHeader() {
  return (
    <div className="p-4 shadow-sm bg-white">
      {/* <Image src={'/logo.png'} alt='logo' width={200} height={100}
                className='w-[140px]'
            /> */}
      <div className="text-2xl font-extrabold tracking-tight leading-none">
        <span className="bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600 bg-clip-text text-transparent">
          Astranyx
        </span>
        <span className="text-muted-foreground">.ai</span>
      </div>
    </div>
  );
}

export default InterviewHeader;
