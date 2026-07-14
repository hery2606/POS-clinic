import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      closeButton={true}
      position="bottom-right"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-white group-[.toaster]:text-[#13222D] group-[.toaster]:border-[#DFE6EB] group-[.toaster]:shadow-lg rounded-xl font-sans pointer-events-auto",
          description: "group-[.toast]:text-[#67737C]",
          actionButton:
            "group-[.toast]:bg-[#1B9C90] group-[.toast]:text-white group-[.toast]:rounded-lg",
          cancelButton:
            "group-[.toast]:bg-[#EFF4F8] group-[.toast]:text-[#67737C] group-[.toast]:rounded-lg",
          closeButton:
            "group-[.toast]:bg-white group-[.toast]:text-[#13222D] group-[.toast]:border-[#DFE6EB] hover:group-[.toast]:bg-[#EFF4F8] group-[.toast]:rounded-lg transition-all",
          success: "group-[.toast]:border-l-4 group-[.toast]:border-l-[#1B9C90] group-[.toast]:text-[#1B9C90]",
          error: "group-[.toast]:border-l-4 group-[.toast]:border-l-[#E62C2C] group-[.toast]:text-[#E62C2C]",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
