import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { waitFor } from "@testing-library/react";
import VagaForm from "@/components/vagas/VagaForm";
import { tryApiPost } from "@/lib/try-api";

jest.mock("@/lib/try-api", () => ({
  tryApiPost: jest.fn(),
}));

describe("VagaForm", () => {
  const tryApiPostMock = tryApiPost as jest.Mock;

  beforeEach(() => {
    tryApiPostMock.mockResolvedValue({
      id: 1,
      label: "A-01",
      active: true,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("cadastra vaga e reseta o formulário", async () => {
    const onCreated = jest.fn();
    render(<VagaForm onCreated={onCreated} />);

    await userEvent.type(screen.getByPlaceholderText("A-01"), "A-01");
    await userEvent.click(screen.getByRole("switch"));
    await userEvent.click(screen.getByRole("button", { name: /cadastrar/i }));

    expect(tryApiPostMock).toHaveBeenCalledWith(
      "/spots",
      { label: "A-01", active: false },
      "Vaga criada!"
    );
    await waitFor(() => expect(onCreated).toHaveBeenCalled());
    expect(
      (screen.getByPlaceholderText("A-01") as HTMLInputElement).value
    ).toBe("");
  });
});
