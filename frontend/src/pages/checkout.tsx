import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { ArrowLeft, CreditCard, Smartphone, Wallet } from 'lucide-react'
import { cartApi, checkoutApi, CartResponse } from '@/lib/api'
import { formatPrice } from '@/lib/utils'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/hooks/use-toast'

const checkoutSchema = z.object({
  street: z.string().min(1, 'Street address is required'),
  city: z.string().min(1, 'City is required'),
  zip: z.string().min(1, 'ZIP code is required'),
  paymentMethod: z.enum(['stripe', 'esewa', 'khalti']),
})

type CheckoutFormData = z.infer<typeof checkoutSchema>

export function CheckoutPage() {
  const [isProcessing, setIsProcessing] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart', user?.userId],
    queryFn: () => cartApi.getCart(user!.userId),
    enabled: !!user,
  })

  const checkoutMutation = useMutation({
    mutationFn: checkoutApi.checkout,
    onSuccess: (response) => {
      if (response.data.paymentStatus === 'COMPLETED') {
        toast({
          title: 'Order successful!',
          description: 'Your order has been placed successfully.',
        })
        navigate('/app/profile')
      } else if (response.data.paymentUrl) {
        // Redirect to external payment
        window.location.href = response.data.paymentUrl
      }
    },
    onError: () => {
      toast({
        title: 'Checkout failed',
        description: 'Please try again or contact support.',
        variant: 'destructive',
      })
    },
  })

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: 'stripe',
    },
  })

  const selectedPaymentMethod = watch('paymentMethod')

  const onSubmit = async (data: CheckoutFormData) => {
    if (!user || !cart) return

    setIsProcessing(true)
    try {
      await checkoutMutation.mutateAsync({
        userId: user.userId,
        paymentMethod: data.paymentMethod,
        shippingAddress: JSON.stringify({
          street: data.street,
          city: data.city,
          zip: data.zip,
        }),
        paymentToken: 'mock-payment-token', // In real app, this would come from payment provider
      })
    } finally {
      setIsProcessing(false)
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center h-96">
          <div className="loading-dots mb-4">
            <div></div>
            <div></div>
            <div></div>
            <div></div>
          </div>
          <p className="text-muted-foreground">Loading checkout...</p>
        </div>
      </div>
    )
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center">Cart is Empty</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/app/catalog">Continue Shopping</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" asChild>
          <Link to="/app/cart">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Cart
          </Link>
        </Button>
        <h1 className="text-3xl font-bold">Checkout</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid lg:grid-cols-2 gap-8">
        {/* Checkout Form */}
        <div className="space-y-6">
          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle>Shipping Address</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="street">Street Address</Label>
                <Input
                  id="street"
                  placeholder="123 Main Street"
                  {...register('street')}
                />
                {errors.street && (
                  <p className="text-sm text-destructive">{errors.street.message}</p>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    placeholder="New York"
                    {...register('city')}
                  />
                  {errors.city && (
                    <p className="text-sm text-destructive">{errors.city.message}</p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="zip">ZIP Code</Label>
                  <Input
                    id="zip"
                    placeholder="10001"
                    {...register('zip')}
                  />
                  {errors.zip && (
                    <p className="text-sm text-destructive">{errors.zip.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Method</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="stripe"
                    value="stripe"
                    {...register('paymentMethod')}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="stripe" className="flex items-center gap-2 cursor-pointer">
                    <CreditCard className="h-4 w-4" />
                    Credit/Debit Card (Stripe)
                  </Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="esewa"
                    value="esewa"
                    {...register('paymentMethod')}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="esewa" className="flex items-center gap-2 cursor-pointer">
                    <Smartphone className="h-4 w-4" />
                    eSewa
                  </Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="khalti"
                    value="khalti"
                    {...register('paymentMethod')}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="khalti" className="flex items-center gap-2 cursor-pointer">
                    <Wallet className="h-4 w-4" />
                    Khalti
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Items */}
              <div className="space-y-3">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <img
                      src={item.clothingImage}
                      alt={item.clothingName}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{item.clothingName}</h4>
                      <p className="text-xs text-muted-foreground">
                        Size: {item.selectedSize} • Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="font-medium text-sm">
                      {formatPrice(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>
              
              <Separator />
              
              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{formatPrice(cart.shipping)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{formatPrice(cart.total)}</span>
                </div>
              </div>
              
              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <div className="loading-dots mr-2">
                      <div></div>
                      <div></div>
                      <div></div>
                      <div></div>
                    </div>
                    Processing...
                  </>
                ) : (
                  `Pay ${formatPrice(cart.total)}`
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  )
}
