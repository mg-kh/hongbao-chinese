import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { apiErrorMessage } from "@/utils/apiErrorMessage";

const axiosError = (status: number, data: unknown) =>
  new AxiosError(
    `Request failed with status code ${status}`,
    "ERR_BAD_REQUEST",
    undefined,
    undefined,
    {
      status,
      statusText: "",
      data,
      headers: {},
      config: { headers: new AxiosHeaders() },
    },
  );

describe("apiErrorMessage", () => {
  it("prefers the API's message", () => {
    expect(
      apiErrorMessage(
        axiosError(409, {
          message: "This category is used by 1 reel(s). Move or delete them first.",
        }),
      ),
    ).toBe("This category is used by 1 reel(s). Move or delete them first.");
  });

  it("joins validation message arrays", () => {
    expect(apiErrorMessage(axiosError(400, { message: ["a", "b"] }))).toBe(
      "a, b",
    );
  });

  it("falls back to the error's own message", () => {
    expect(apiErrorMessage(axiosError(500, "oops"))).toBe(
      "Request failed with status code 500",
    );
    expect(apiErrorMessage(new Error("Network Error"))).toBe("Network Error");
    expect(apiErrorMessage("nope")).toBeUndefined();
  });
});
