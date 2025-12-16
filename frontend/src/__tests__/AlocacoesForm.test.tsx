import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AlocacoesForm from "@/components/alocacoes/AlocacoesForm";
import type { Carro } from "@/types/carro";
import type { Vaga } from "@/types/vaga";
import { tryApiPost } from "@/lib/try-api";

jest.mock("@/lib/try-api", () => ({
  tryApiPost: jest.fn(),
}));

const vehicles: Carro[] = [
  { id: 1, model: "Civic", color: "Prata", plate: "ABC1234" },
];

const spots: Vaga[] = [{ id: 10, label: "A-01", active: true }];

describe("AlocacoesForm", () => {
  const tryApiPostMock = tryApiPost as jest.Mock;

  beforeEach(() => {
    tryApiPostMock.mockResolvedValue({ id: 1 });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("cria alocação com veículo e vaga selecionados", async () => {
    const onCreated = jest.fn();
    render(
      <AlocacoesForm vehicles={vehicles} spots={spots} onCreated={onCreated} />
    );

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: /ve[ií]culo/i }),
      "1"
    );
    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: /vaga/i }),
      "10"
    );

    await userEvent.click(screen.getByRole("button", { name: /alocar/i }));

    expect(tryApiPostMock).toHaveBeenCalledWith(
      "/assignments",
      { vehicleId: 1, parkingSpotId: 10 },
      "Alocacao criada!"
    );
    await waitFor(() => expect(onCreated).toHaveBeenCalled());
  });
});
