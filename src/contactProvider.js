// Select the Worker only after its custom domain, verification and delivery are operational.
export const useContactWorker = import.meta.env.VITE_CONTACT_PROVIDER === 'worker'
