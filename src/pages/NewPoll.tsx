import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, X, ChevronRight, ChevronLeft, Check } from 'lucide-react'
import { collection, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { PollType, PollStatus } from '@/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

type Step = 1 | 2 | 3 | 4

export default function NewPoll() {
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const [currentStep, setCurrentStep] = useState<Step>(1)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Form data
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<PollType>('single')
  const [options, setOptions] = useState<string[]>(['', ''])
  const [anonymous, setAnonymous] = useState(false)
  const [allowVoteEdit, setAllowVoteEdit] = useState(false)
  const [openDate, setOpenDate] = useState('')
  const [openTime, setOpenTime] = useState('')
  const [closeDate, setCloseDate] = useState('')
  const [closeTime, setCloseTime] = useState('')

  const totalSteps = 4

  // Compute poll status based on dates
  const computeStatus = (openDate: Date | null, closeDate: Date | null): PollStatus => {
    const now = new Date()
    
    if (!openDate && !closeDate) {
      return 'open' // No dates = open immediately
    }
    
    if (openDate && now < openDate) {
      return 'scheduled'
    }
    
    if (closeDate && now > closeDate) {
      return 'closed'
    }
    
    return 'open'
  }

  const handleAddOption = () => {
    setOptions([...options, ''])
  }

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index))
    }
  }

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }

  const validateStep = (step: Step): boolean => {
    setError('')

    switch (step) {
      case 1:
        if (!title.trim()) {
          setError('Please enter a poll title')
          return false
        }
        return true

      case 2:
        if (type === 'yesno') {
          // Yes/No polls don't need custom options
          return true
        }
        const validOptions = options.filter((opt) => opt.trim() !== '')
        if (validOptions.length < 2) {
          setError('Please provide at least 2 options')
          return false
        }
        return true

      case 3:
        // Settings step - always valid
        return true

      case 4:
        // Dates step - validate date logic
        if (openDate && closeDate) {
          const open = new Date(`${openDate}T${openTime || '00:00'}`)
          const close = new Date(`${closeDate}T${closeTime || '23:59'}`)
          if (close <= open) {
            setError('Close date must be after open date')
            return false
          }
        }
        return true

      default:
        return true
    }
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < totalSteps) {
        setCurrentStep((prev) => (prev + 1) as Step)
      }
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as Step)
      setError('')
    }
  }

  const handleSubmit = async () => {
    if (!validateStep(4)) return

    if (!currentUser) {
      setError('You must be logged in to create a poll')
      return
    }

    setLoading(true)

    try {
      // Parse dates
      const openDateTime = openDate
        ? new Date(`${openDate}T${openTime || '00:00'}`)
        : null
      const closeDateTime = closeDate
        ? new Date(`${closeDate}T${closeTime || '23:59'}`)
        : null

      // Create poll options
      let pollOptions: Array<{ id: string; text: string; votes: number }> = []

      if (type === 'yesno') {
        pollOptions = [
          { id: 'yes', text: 'Yes', votes: 0 },
          { id: 'no', text: 'No', votes: 0 },
        ]
      } else {
        const validOptions = options.filter((opt) => opt.trim() !== '')
        pollOptions = validOptions.map((text, index) => ({
          id: `option-${index}`,
          text: text.trim(),
          votes: 0,
        }))
      }

      // Compute status
      const status = computeStatus(openDateTime, closeDateTime)

      // Create poll document
      const pollData = {
        title: title.trim(),
        description: description.trim() || null,
        type,
        options: pollOptions,
        anonymous,
        allowVoteEdit,
        openDate: openDateTime ? Timestamp.fromDate(openDateTime) : null,
        closeDate: closeDateTime ? Timestamp.fromDate(closeDateTime) : null,
        createdBy: currentUser.uid,
        createdAt: serverTimestamp(),
        status,
      }

      const docRef = await addDoc(collection(firestore, 'polls'), pollData)

      // Navigate to the newly created poll
      navigate(`/polls/${docRef.id}`)
    } catch (err: any) {
      console.error('Error creating poll:', err)
      setError(err.message || 'Failed to create poll. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Poll Title *</Label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="Enter poll title"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Enter poll description (optional)"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label>Poll Type *</Label>
              <RadioGroup value={type} onValueChange={(v) => setType(v as PollType)}>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yesno" id="type-yesno" />
                    <Label htmlFor="type-yesno" className="font-normal cursor-pointer">
                      Yes/No - Simple binary choice
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="single" id="type-single" />
                    <Label htmlFor="type-single" className="font-normal cursor-pointer">
                      Single Choice - Select one option
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="multiple" id="type-multiple" />
                    <Label htmlFor="type-multiple" className="font-normal cursor-pointer">
                      Multiple Choice - Select multiple options
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="approval" id="type-approval" />
                    <Label htmlFor="type-approval" className="font-normal cursor-pointer">
                      Approval Voting - Approve any number of options
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-4">
            {type === 'yesno' ? (
              <div className="rounded-md bg-muted p-4">
                <p className="text-sm text-muted-foreground">
                  Yes/No polls automatically include "Yes" and "No" options.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <Label>Options *</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddOption}
                    disabled={loading}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Option
                  </Button>
                </div>

                {options.map((option, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      required
                      placeholder={`Option ${index + 1}`}
                      disabled={loading}
                    />
                    {options.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveOption(index)}
                        aria-label={`Remove option ${index + 1}`}
                        disabled={loading}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        )

      case 3:
        return (
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="anonymous"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                disabled={loading}
              />
              <Label htmlFor="anonymous" className="font-normal cursor-pointer">
                Anonymous voting - Hide voter identities
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="allowVoteEdit"
                checked={allowVoteEdit}
                onChange={(e) => setAllowVoteEdit(e.target.checked)}
                disabled={loading}
              />
              <Label htmlFor="allowVoteEdit" className="font-normal cursor-pointer">
                Allow vote editing - Users can change their votes
              </Label>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-4">
            <div className="rounded-md bg-muted p-4">
              <p className="text-sm text-muted-foreground mb-2">
                Set when the poll opens and closes. Leave empty to open immediately and never close.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="openDate">Open Date (Optional)</Label>
              <div className="flex gap-2">
                <Input
                  id="openDate"
                  type="date"
                  value={openDate}
                  onChange={(e) => setOpenDate(e.target.value)}
                  disabled={loading}
                />
                <Input
                  type="time"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  disabled={loading || !openDate}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="closeDate">Close Date (Optional)</Label>
              <div className="flex gap-2">
                <Input
                  id="closeDate"
                  type="date"
                  value={closeDate}
                  onChange={(e) => setCloseDate(e.target.value)}
                  min={openDate || undefined}
                  disabled={loading}
                />
                <Input
                  type="time"
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  disabled={loading || !closeDate}
                />
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  const stepTitles = [
    'Basic Information',
    'Poll Options',
    'Settings',
    'Schedule',
  ]

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create New Poll</h1>
        <p className="text-muted-foreground">
          Step {currentStep} of {totalSteps}: {stepTitles[currentStep - 1]}
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center justify-between">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
          <React.Fragment key={step}>
            <div className="flex items-center">
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full border-2',
                  step < currentStep
                    ? 'border-primary bg-primary text-primary-foreground'
                    : step === currentStep
                    ? 'border-primary bg-background text-primary'
                    : 'border-muted bg-background text-muted-foreground'
                )}
              >
                {step < currentStep ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <span>{step}</span>
                )}
              </div>
              {step < totalSteps && (
                <div
                  className={cn(
                    'h-1 w-16',
                    step < currentStep ? 'bg-primary' : 'bg-muted'
                  )}
                />
              )}
            </div>
          </React.Fragment>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{stepTitles[currentStep - 1]}</CardTitle>
          <CardDescription>
            {currentStep === 1 && 'Enter the basic information for your poll'}
            {currentStep === 2 && 'Add options for voters to choose from'}
            {currentStep === 3 && 'Configure voting settings'}
            {currentStep === 4 && 'Set when the poll opens and closes'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 rounded-md bg-destructive/15 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-6">
            {renderStepContent()}

            <div className="flex gap-4 pt-4">
              {currentStep > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  disabled={loading}
                >
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              )}
              <div className="flex-1" />
              {currentStep < totalSteps ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  disabled={loading}
                >
                  Next
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'Create Poll'}
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/dashboard')}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
