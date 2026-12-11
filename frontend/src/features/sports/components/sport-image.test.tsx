import { fireEvent, render } from "@testing-library/react"
import { SportImage } from "@/features/sports/components/sport-image"

it("falls back from a failed provider image to the matching sport and then a neutral illustration", () => {
  const { container } = render(<SportImage sport="TAEKWONDO" src="https://images.test/broken.jpg" alt="Event" />)
  fireEvent.error(container.querySelector("img")!)
  expect(container.querySelector("img")).toHaveAttribute("src", "/images/sports/taekwondo.webp")
  fireEvent.error(container.querySelector("img")!)
  expect(container.querySelector("img")).toBeNull()
  expect(container.querySelector(".sport-image-placeholder")).toBeInTheDocument()
})

it("does not assign an unrelated sport image to an unconfigured competition", () => {
  const { container } = render(<SportImage sport={null} />)
  expect(container.querySelector("img")).toBeNull()
})
