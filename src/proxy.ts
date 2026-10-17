import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
    const token = request.cookies.get("session")?.value;
    if (token) {
        return NextResponse.next();
    }
    const loginUrl = new URL('/login', request.url);

    const redirectPath = request.nextUrl.pathname + request.nextUrl.search;

    loginUrl.searchParams.set("redirect", redirectPath);
    
    return NextResponse.redirect(loginUrl);
}

export const config = {
    matcher: [
        "/admin/:path*",
    ],
};
