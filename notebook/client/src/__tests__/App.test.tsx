import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import App from "../App";

describe("🏠 App component", () => {
  it("renders title correctly", () => {
    render(<App />);
    expect(
      screen.getByText(/Image-Aware Property Search/i)
    ).toBeInTheDocument();
  });

  it("shows analyze button", () => {
    render(<App />);
    expect(
      screen.getByRole("button", { name: /Analyze/i })
    ).toBeInTheDocument();
  });
});
