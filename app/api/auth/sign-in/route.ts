import { NextResponse, NextRequest } from "next/server";
import { ActionResult } from "@/shared/types";
import { SignInFormData } from "@/app/auth/_types/sign-in-form.schema";

export async function POST(
  req: NextRequest,
): Promise<NextResponse<ActionResult>> {
  const { login = '', password = ''} = await req.json() as SignInFormData;

  console.log("Received login request:", { login, password });

  if (login === "test@test.com" && password === "password123") {
    return new NextResponse(
      JSON.stringify({
        success: true,
        message: "Вход выполнен успешно",
      }),
      { status: 200 },
    );
  } else {
    return new NextResponse(
      JSON.stringify({
        success: false,
        message: "Неверный логин или пароль",
        errors: { login: ["Неверный логин или пароль"] },
      }),
      { status: 401 },
    );
  }
}
