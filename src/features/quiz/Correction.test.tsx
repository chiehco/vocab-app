// @vitest-environment happy-dom
import { act } from "react";
import { expect, it } from "vitest";
import { createComponentHarness } from "../../test/componentHarness";
import { explainSpelling, inputHint, isExactFillAnswer, recallAnswers } from "../../quiz/fillAnswer";
import Correction from "./Correction";

it("explains real differences without silently broadening the grading rule", () => {
  expect(explainSpelling("master’s", "master")).toContain("多了");
  expect(explainSpelling("child", "children")).toContain("ren");
  expect(explainSpelling("form", "from")).toContain("第 2");
  expect(inputHint("ｆｉｌｌ")).toContain("全形");
  expect(inputHint("go  on")).toContain("空格");
  expect(inputHint("go\u200b")).toContain("看不見");
  expect(inputHint(" café ")).toBeNull();
  expect(isExactFillAnswer("ｆｉｌｌ", "fill")).toBe(false);
});

it("keeps the first answer visible and retries locally until correct", async () => {
  const view = createComponentHarness();
  try {
    await view.render(<Correction original="master’s" answer="master" />);
    const input = view.container.querySelector("input")!;
    const form = view.container.querySelector("form")!;
    const retry = async (value: string) => {
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await act(async () => { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    };
    await retry("maste");
    expect(view.container.querySelector('[role="status"]')?.textContent).toContain("少了");
    await retry("MASTER");
    expect(view.container.textContent).toContain("訂正正確");
    expect(view.container.textContent).toContain("master’s");
    expect(view.container.querySelector("form")).toBeNull();
  } finally { await view.unmount(); }
});

it("keeps sentence grading strict while offering the recorded card spellings", () => {
  expect(recallAnswers("bicycle/bike", ["bicycle", "bike"])).toEqual(["bicycle", "bike"]);
  expect(recallAnswers("parent", [])).toEqual(["parent"]);
  expect(isExactFillAnswer("parents", "parent")).toBe(false);
});
