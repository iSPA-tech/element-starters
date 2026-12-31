import Alpine from 'alpinejs'
import IspaAlpine, { toast } from '@ispa-tech/element-alpine'

// A form that is sent without leaving the page (see groups/index.blade.php). `errors` has the messages of a 422 by field name.
Alpine.data('jsonForm', () => ({
  errors: {},
  async save(form) {
    try {
      const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      const answer = await response.json()
      this.errors = response.status === 422 ? answer.errors : {}
      if (response.status === 422) form.elements[Object.keys(answer.errors)[0]]?.focus()
      else if (response.ok) toast.success(answer.message)
      else throw new Error(answer.message)
    } catch (error) {
      console.error(error)
      toast.error('Not saved. Reload the page and try again.')
    }
  },
}))

Alpine.plugin(IspaAlpine)
Alpine.start()
