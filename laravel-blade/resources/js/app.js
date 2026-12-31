import Alpine from 'alpinejs'
import IspaAlpine, { toast } from '@ispa-tech/element-alpine'

// A form that is sent without leaving the page (see groups/index.blade.php).
Alpine.data('jsonForm', () => ({
  async save(form) {
    const sent = new FormData(form)
    try {
      const response = await fetch(form.action, { method: 'POST', body: sent, headers: { Accept: 'application/json' } })
      const answer = await response.json()
      if (response.status === 422) {
        // Each message goes to its form item and the focus to the first one. `unknown` has those that no field is named after.
        const { unknown } = this.$ispaErrors(answer.errors, { sent, form })
        if (Object.keys(unknown).length) toast.error(Object.values(unknown).flat().join(' '))
      } else if (response.ok) toast.success(answer.message)
      else throw new Error(answer.message)
    } catch (error) {
      console.error(error)
      toast.error('Not saved. Reload the page and try again.')
    }
  },
}))

Alpine.plugin(IspaAlpine)
Alpine.start()
