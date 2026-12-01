import { Toaster as Sonner, type ToasterProps } from 'sonner';

/** Toast host. Show one with `toast('Link copied')` from 'sonner'. */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-center"
      toastOptions={{ classNames: { toast: 'bg-primary! text-primary-foreground! border-0! text-small!' } }}
      {...props}
    />
  );
}

export { Toaster };
