export { default as proxy} from "next-auth/middleware";

// Указываем, какие именно маршруты нужно защитить
export const config = {
  matcher: [
    "/admin/:path*", // защитит /dashboard и все вложенные пути (/dashboard/settings и т.д.)
  ],
};
