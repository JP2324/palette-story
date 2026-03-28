import { SignUp } from "@clerk/nextjs";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[#F9F9F7] flex flex-col">
      <div className="px-6 py-4 md:px-12">
        <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl tracking-tight w-fit">
          Palette Story
          <span className="w-2 h-2 rounded-full bg-[#E6B95C]"></span>
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center pb-16">
        <SignUp />
      </div>
    </div>
  );
}
