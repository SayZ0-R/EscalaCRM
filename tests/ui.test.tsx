// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from "@testing-library/react"
import { afterEach, it, expect, vi } from "vitest"
import { Modal, SearchBox } from "../src/core"
afterEach(cleanup)
it("permite buscar pelo campo acessível", () => {
  const set = vi.fn()
  render(<SearchBox value="" set={set} placeholder="Nome ou curso" />)
  fireEvent.change(screen.getByRole("searchbox", { name: "Nome ou curso" }), { target: { value: "Ana" } })
  expect(set).toHaveBeenCalledWith("Ana")
})
it("fecha o diálogo por Escape", () => {
  const close = vi.fn()
  render(
    <Modal title="Contato" close={close}>
      <p>Dados</p>
    </Modal>,
  )
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" })
  expect(close).toHaveBeenCalled()
})
