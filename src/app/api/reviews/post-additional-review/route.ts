import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { postAdditionalReviewToExisting } from "@/entities/review/services/review.service";
import { additionalReviewDTOSchema } from "@/entities/review/models/review.validators";

import { ZodError } from "zod";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest) {
    try {
        const userId = request.headers.get("x-user-id");
        const body = await request.json();
        const data = additionalReviewDTOSchema.parse(body);
        await postAdditionalReviewToExisting(data, userId!);
        revalidateTag(`reviews-${data.restId}`, "max");
        return NextResponse.json("Success", { status: 200 });
    } catch (error) {
        if (error instanceof ZodError) {
            return NextResponse.json(
                { message: "Данные не прошли валидацию на сервере" },
                { status: 400 }
            );
        }
        if (error instanceof Error) {
            return NextResponse.json({ message: error.message }, { status: 500 });
        }
        return NextResponse.json({ message: "Не удалось дополнить отзыв" }, { status: 500 });
    }
}
