import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within, userEvent } from "@/test/utils";
import type { University } from "@/types";

let listState: {
	data?: University[];
	isLoading: boolean;
	isError: boolean;
	refetch: () => void;
};
const removeMutate = vi.fn();

vi.mock("@/features/queries", () => ({
	universities: {
		useList: () => listState,
		useRemove: () => ({ mutate: removeMutate }),
		useCreate: () => ({ mutateAsync: vi.fn(), isPending: false }),
		useUpdate: () => ({ mutateAsync: vi.fn(), isPending: false }),
	},
}));

import { UniversityPage } from "./UniversityPage";

const uni: University = {
	id: "u1",
	name: "ETH Zürich",
	website: "",
	location: "Zürich",
	main_ranking: 7,
	application_fee: 150,
	application_deadline: "2025-12-15T00:00:00Z",
	early_deadline: "2025-12-01T00:00:00Z",
	is_gre_must: "YES",
	is_gmat_must: false,
	lor_count: 3,
	is_official_transcript_required: false,
	is_transcript_needs_evaluation: false,
	accepted_evaluations: [],
	remarks: "",
};

beforeEach(() => {
	removeMutate.mockClear();
	listState = { data: [], isLoading: false, isError: false, refetch: vi.fn() };
});

describe("UniversityPage", () => {
	it("shows the loading state", () => {
		listState = { isLoading: true, isError: false, refetch: vi.fn() };
		render(<UniversityPage />);
		expect(screen.getByText("Gathering things…")).toBeInTheDocument();
	});

	it("shows the calm empty state when there are no universities", () => {
		render(<UniversityPage />);
		expect(screen.getByText("Let's begin the journey")).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: /Add your first university/ })
		).toBeInTheDocument();
	});

	it("renders university rows with name, rank and GRE tag", () => {
		listState = { data: [uni], isLoading: false, isError: false, refetch: vi.fn() };
		render(<UniversityPage />);
		expect(screen.getAllByText("ETH Zürich").length).toBeGreaterThanOrEqual(1);
		expect(screen.getAllByText("#7").length).toBeGreaterThanOrEqual(1);
		expect(screen.getAllByText("GRE").length).toBeGreaterThanOrEqual(1);
	});

	it("deletes a university via the row menu", async () => {
		const user = userEvent.setup();
		listState = { data: [uni], isLoading: false, isError: false, refetch: vi.fn() };
		render(<UniversityPage />);

		await user.click(screen.getAllByLabelText("Row actions")[0]);
		await waitFor(() => expect(screen.getByText("Delete")).toBeInTheDocument());
		await user.click(screen.getByText("Delete"));
		expect(removeMutate).toHaveBeenCalledWith("u1");
	});

	it("restores keyboard focus after Escape and preserves tab wrapping", async () => {
		const user = userEvent.setup();
		listState.data = [uni];
		render(<UniversityPage />);
		const opener = screen.getByRole("button", { name: "Add university" });
		await user.tab();
		await user.tab();
		expect(opener).toHaveFocus();
		await user.keyboard("{Enter}");

		const dialog = await screen.findByRole("dialog", { name: "Add a university" });
		const close = within(dialog).getByRole("button", { name: "Close" });
		expect(close).toHaveFocus();
		await user.tab();
		expect(within(dialog).getByRole("textbox", { name: "University name" })).toHaveFocus();
		await user.tab({ shift: true });
		expect(close).toHaveFocus();
		await user.tab({ shift: true });
		expect(within(dialog).getByRole("button", { name: "Save university" })).toHaveFocus();
		await user.tab();
		expect(close).toHaveFocus();

		await user.keyboard("{Escape}");
		expect(dialog).not.toBeInTheDocument();
		await waitFor(() => expect(opener).toHaveFocus());
		await user.tab();
		expect(screen.getAllByRole("button", { name: "Row actions" })[0]).toHaveFocus();
	});

	it.each(["Cancel", "Close"])("returns to the empty-state opener on %s", async (dismiss) => {
		const user = userEvent.setup();
		render(<UniversityPage />);
		const opener = screen.getByRole("button", { name: "Add your first university" });
		await user.click(opener);
		const dialog = await screen.findByRole("dialog", { name: "Add a university" });
		await user.click(within(dialog).getByRole("button", { name: dismiss }));
		expect(dialog).not.toBeInTheDocument();
		await waitFor(() => expect(opener).toHaveFocus());
	});

	it("filters rows by the search box", async () => {
		const user = userEvent.setup();
		const other: University = { ...uni, id: "u2", name: "TU Delft", location: "Delft" };
		listState = {
			data: [uni, other],
			isLoading: false,
			isError: false,
			refetch: vi.fn(),
		};
		render(<UniversityPage />);
		await user.type(screen.getByPlaceholderText("Search"), "Delft");
		expect(screen.getAllByText("TU Delft").length).toBeGreaterThanOrEqual(1);
		expect(screen.queryByText("ETH Zürich")).not.toBeInTheDocument();
	});
});
