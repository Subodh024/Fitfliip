import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { SwipeDeck } from "../swipe-deck"
import { describe } from "vitest"
import { ClothingItem } from "@/lib/api"
import { vi } from "vitest"

// Mock the API
vi.mock("@/lib/api", () => ({
  swipeApi: {
    swipe: vi.fn(),
  },
  cartApi: {
    addToCart: vi.fn(),
  },
}))

// Mock the auth context
vi.mock("@/contexts/auth-context", () => ({
  useAuth: () => ({
    user: {
      userId: 1,
      name: "Test User",
      email: "test@example.com",
    },
  }),
}))

// Mock the toast hook
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}))

const mockItems: ClothingItem[] = [
  {
    id: 1,
    brandId: 1,
    name: "Test Jacket",
    description: "A test jacket for testing",
    assetUrl: "https://example.com/jacket.jpg",
    price: 99.99,
    sizes: '["S", "M", "L"]',
    fabric: "Cotton",
    stockQuantity: 10,
    category: "Jackets",
    color: "Blue",
    createdAt: "2025-01-20T10:00:00Z",
    isActive: true,
  },
  {
    id: 2,
    brandId: 1,
    name: "Test Shirt",
    description: "A test shirt for testing",
    assetUrl: "https://example.com/shirt.jpg",
    price: 49.99,
    sizes: '["S", "M", "L"]',
    fabric: "Cotton",
    stockQuantity: 15,
    category: "Shirts",
    color: "White",
    createdAt: "2025-01-20T10:00:00Z",
    isActive: true,
  },
]

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient()
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

describe("SwipeDeck", () => {
  it("renders the first item correctly", () => {
    render(
      <TestWrapper>
        <SwipeDeck items={mockItems} />
      </TestWrapper>
    )

    expect(screen.getByText("Test Jacket")).toBeInTheDocument()
    expect(screen.getByText("$99.99")).toBeInTheDocument()
    expect(screen.getByText("A test jacket for testing")).toBeInTheDocument()
  })

  it("shows no more items message when items array is empty", () => {
    render(
      <TestWrapper>
        <SwipeDeck items={[]} />
      </TestWrapper>
    )

    expect(screen.getByText("No more items!")).toBeInTheDocument()
    expect(
      screen.getByText(/You've seen all available items/)
    ).toBeInTheDocument()
  })

  it("calls onSwipeComplete when like button is clicked", async () => {
    const onSwipeComplete = vi.fn()

    render(
      <TestWrapper>
        <SwipeDeck items={mockItems} onSwipeComplete={onSwipeComplete} />
      </TestWrapper>
    )

    const likeButton = screen.getByRole("button", { name: /heart/i })
    fireEvent.click(likeButton)

    await waitFor(() => {
      expect(onSwipeComplete).toHaveBeenCalledWith(mockItems[0], "LIKE")
    })
  })

  it("calls onSwipeComplete when pass button is clicked", async () => {
    const onSwipeComplete = vi.fn()

    render(
      <TestWrapper>
        <SwipeDeck items={mockItems} onSwipeComplete={onSwipeComplete} />
      </TestWrapper>
    )

    const passButton = screen.getByRole("button", { name: /x/i })
    fireEvent.click(passButton)

    await waitFor(() => {
      expect(onSwipeComplete).toHaveBeenCalledWith(mockItems[0], "DISLIKE")
    })
  })

  it("shows add to cart button", () => {
    render(
      <TestWrapper>
        <SwipeDeck items={mockItems} />
      </TestWrapper>
    )

    expect(
      screen.getByRole("button", { name: /shopping bag/i })
    ).toBeInTheDocument()
  })
})
