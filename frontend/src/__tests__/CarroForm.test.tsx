import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { waitFor } from "@testing-library/react";
import CarroForm from "@/components/carros/CarroForm";
import { tryApiPost } from "@/lib/try-api";

jest.mock("@/lib/try-api", () => ({
  tryApiPost: jest.fn(),
}));

describe("CarroForm", () => {
  const tryApiPostMock = tryApiPost as jest.Mock;

  beforeEach(() => {
    tryApiPostMock.mockResolvedValue({
      id: 1,
      model: "Civic",
      color: "Prata",
      plate: "ABC1234",
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("cadastra carro e reseta o formulário", async () => {
    const onCreated = jest.fn();
    render(<CarroForm onCreated={onCreated} />);

    await userEvent.type(screen.getByPlaceholderText("Ex: Civic"), "Civic");
    await userEvent.type(screen.getByPlaceholderText("Ex: Prata"), "Prata");
    await userEvent.type(screen.getByPlaceholderText("ABC1D23"), "ABC1D23");

    await userEvent.click(screen.getByRole("button", { name: /cadastrar/i }));

    expect(tryApiPostMock).toHaveBeenCalledWith(
      "/vehicles",
      { model: "Civic", color: "Prata", plate: "ABC1D23" },
      "Carro cadastrado!"
    );
    await waitFor(() => expect(onCreated).toHaveBeenCalled());
    expect(
      (screen.getByPlaceholderText("Ex: Civic") as HTMLInputElement).value
    ).toBe("");
  });
});
