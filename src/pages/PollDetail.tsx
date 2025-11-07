import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Lock, Clock, AlertCircle } from 'lucide-react'
import { doc, onSnapshot, collection, Timestamp, serverTimestamp, runTransaction } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { PollType, PollStatus, PollOption } from '@/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PollResults } from '@/components/PollResults'
import { cn } from '@/lib/utils'

interface Poll {
  id: string
  title: string
  description?: string
  type: PollType
  options: PollOption[]
  anonymous: boolean
  allowVoteEdit: boolean
  openDate: Timestamp | null
  closeDate: Timestamp | null
  createdBy: string
  status: PollStatus
}

export default function PollDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const [poll, setPoll] = useState<Poll | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedOptions, setSelectedOptions] = useState<string[]>([])
  const [voting, setVoting] = useState(false)
  const [hasVoted, setHasVoted] = useState(false)
  const [existingVote, setExistingVote] = useState<any>(null)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [success, setSuccess] = useState('')
  const [allVotes, setAllVotes] = useState<any[]>([])

  // Compute status
  const computeStatus = (poll: Poll): PollStatus => {
    const now = new Date()
    const openDate = poll.openDate?.toDate() || null
    const closeDate = poll.closeDate?.toDate() || null

    if (!openDate && !closeDate) {
      return 'open'
    }

    if (openDate && now < openDate) {
      return 'scheduled'
    }

    if (closeDate && now > closeDate) {
      return 'closed'
    }

    return 'open'
  }

  // Set up real-time listeners for poll and votes
  useEffect(() => {
    if (!id) {
      setError('Poll ID is required')
      setLoading(false)
      return
    }

    setLoading(true)

    // Real-time listener for poll document
    const pollRef = doc(firestore, 'polls', id)
    const unsubscribePoll = onSnapshot(
      pollRef,
      (pollSnap) => {
        if (!pollSnap.exists()) {
          setError('Poll not found')
          setLoading(false)
          return
        }

        const data = pollSnap.data()
        const pollData: Poll = {
          id: pollSnap.id,
          ...data,
          status: data.status || computeStatus(data as Poll),
        } as Poll

        setPoll(pollData)
        setLoading(false)
      },
      (err) => {
        console.error('Error listening to poll:', err)
        setError(err.message || 'Failed to load poll')
        setLoading(false)
      }
    )

    // Real-time listener for votes subcollection
    const votesRef = collection(firestore, `polls/${id}/votes`)
    const unsubscribeVotes = onSnapshot(
      votesRef,
      (votesSnap) => {
        const votes: any[] = []
        votesSnap.forEach((voteDoc) => {
          votes.push({
            id: voteDoc.id,
            ...voteDoc.data(),
          })
        })
        setAllVotes(votes)

        // Check if current user has voted
        if (currentUser) {
          const userVote = votes.find((v) => v.id === currentUser.uid)
          if (userVote) {
            setExistingVote(userVote)
            setHasVoted(true)

            // Set selected options based on existing vote
            // We need to get poll type from the poll state or fetch it
            // For now, check both value and optionIds
            if (userVote.value !== undefined) {
              // Yes/No poll
              if (userVote.value === true) {
                setSelectedOptions(['yes'])
              } else if (userVote.value === false) {
                setSelectedOptions(['no'])
              }
            } else {
              // Other poll types
              setSelectedOptions(userVote.optionIds || [])
            }
          } else {
            setHasVoted(false)
            setExistingVote(null)
          }
        }
      },
      (err) => {
        console.error('Error listening to votes:', err)
        // Don't fail the whole page if votes listener fails
      }
    )

    // Cleanup listeners on unmount
    return () => {
      unsubscribePoll()
      unsubscribeVotes()
    }
  }, [id, currentUser])

  const handleOptionToggle = (optionId: string) => {
    if (!poll || voting) return

    if (poll.type === 'single' || poll.type === 'yesno') {
      // Single choice - replace selection
      setSelectedOptions([optionId])
    } else {
      // Multiple or approval - toggle selection
      setSelectedOptions((prev) =>
        prev.includes(optionId)
          ? prev.filter((id) => id !== optionId)
          : [...prev, optionId]
      )
    }
  }

  // Validate vote according to poll type
  const validateVote = (): { valid: boolean; error?: string } => {
    if (!poll) {
      return { valid: false, error: 'Poll not found' }
    }

    if (selectedOptions.length === 0) {
      return { valid: false, error: 'Please select at least one option' }
    }

    switch (poll.type) {
      case 'yesno':
        // Yes/No: must select exactly one option (yes or no)
        if (selectedOptions.length !== 1) {
          return { valid: false, error: 'Please select Yes or No' }
        }
        if (!['yes', 'no'].includes(selectedOptions[0])) {
          return { valid: false, error: 'Invalid selection for Yes/No poll' }
        }
        break

      case 'single':
        // Single: must select exactly one option
        if (selectedOptions.length !== 1) {
          return { valid: false, error: 'Please select exactly one option' }
        }
        break

      case 'multiple':
      case 'approval':
        // Multiple/Approval: must select at least one option
        if (selectedOptions.length < 1) {
          return { valid: false, error: 'Please select at least one option' }
        }
        break

      default:
        return { valid: false, error: 'Unknown poll type' }
    }

    return { valid: true }
  }

  const handleVoteClick = () => {
    const validation = validateVote()
    if (!validation.valid) {
      setError(validation.error || 'Invalid vote')
      return
    }

    // Check if user already voted and editing is not allowed
    if (hasVoted && !poll?.allowVoteEdit) {
      setError('You have already voted and vote editing is not allowed for this poll')
      return
    }

    // Show confirmation dialog
    setShowConfirmDialog(true)
  }

  const submitVote = async () => {
    if (!poll || !currentUser || !id) {
      setError('Missing required information')
      return
    }

    const validation = validateVote()
    if (!validation.valid) {
      setError(validation.error || 'Invalid vote')
      setShowConfirmDialog(false)
      return
    }

    // Check poll status
    const status = computeStatus(poll)
    if (status !== 'open') {
      setError('This poll is not currently open for voting')
      setShowConfirmDialog(false)
      return
    }

    // Check if user already voted and editing is not allowed
    if (hasVoted && !poll.allowVoteEdit) {
      setError('You have already voted and vote editing is not allowed for this poll')
      setShowConfirmDialog(false)
      return
    }

    setVoting(true)
    setError('')
    setSuccess('')
    setShowConfirmDialog(false)

    try {
      const voteRef = doc(firestore, `polls/${id}/votes/${currentUser.uid}`)
      
      // Prepare vote data based on poll type
      let voteData: any = {
        pollId: id,
        userId: poll.anonymous ? null : currentUser.uid,
        createdAt: serverTimestamp(),
      }

      if (poll.type === 'yesno') {
        // Yes/No: store as boolean
        voteData.value = selectedOptions[0] === 'yes'
        voteData.optionIds = [] // Not used for yesno
      } else {
        // Single, Multiple, Approval: store as array
        voteData.optionIds = selectedOptions
        voteData.value = null // Not used for other types
      }

      // If updating existing vote, add updatedAt
      if (hasVoted && existingVote) {
        voteData.updatedAt = serverTimestamp()
      }

      // Use transaction to update vote and poll option counts atomically
      await runTransaction(firestore, async (transaction) => {
        const pollRef = doc(firestore, 'polls', id)
        const pollDoc = await transaction.get(pollRef)

        if (!pollDoc.exists()) {
          throw new Error('Poll not found')
        }

        const pollData = pollDoc.data()
        const options = [...(pollData.options || [])]

        // If updating existing vote, decrement old vote counts
        if (hasVoted && existingVote) {
          if (poll.type === 'yesno') {
            // Decrement old yes/no vote
            const oldValue = existingVote.value
            const oldOptionId = oldValue ? 'yes' : 'no'
            const oldOption = options.find((opt: PollOption) => opt.id === oldOptionId)
            if (oldOption) {
              oldOption.votes = Math.max(0, (oldOption.votes || 0) - 1)
            }
          } else {
            // Decrement old option votes
            const oldOptionIds = existingVote.optionIds || []
            oldOptionIds.forEach((oldOptionId: string) => {
              const oldOption = options.find((opt: PollOption) => opt.id === oldOptionId)
              if (oldOption) {
                oldOption.votes = Math.max(0, (oldOption.votes || 0) - 1)
              }
            })
          }
        }

        // Increment new vote counts
        if (poll.type === 'yesno') {
          const newValue = selectedOptions[0] === 'yes'
          const newOptionId = newValue ? 'yes' : 'no'
          const newOption = options.find((opt: PollOption) => opt.id === newOptionId)
          if (newOption) {
            newOption.votes = (newOption.votes || 0) + 1
          }
        } else {
          selectedOptions.forEach((optionId) => {
            const option = options.find((opt: PollOption) => opt.id === optionId)
            if (option) {
              option.votes = (option.votes || 0) + 1
            }
          })
        }

        // Update poll with new option counts
        transaction.update(pollRef, { options })

        // Set/update vote document
        transaction.set(voteRef, voteData, { merge: true })
      })

      // Poll data will be updated automatically via real-time listener
      // Update existing vote state
      setExistingVote(voteData)
      setHasVoted(true)
      setSuccess('Vote submitted successfully!')
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000)
    } catch (err: any) {
      console.error('Error submitting vote:', err)
      setError(err.message || 'Failed to submit vote. Please try again.')
    } finally {
      setVoting(false)
    }
  }


  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            <p className="text-muted-foreground">Loading poll...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error || !poll) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Button
          variant="ghost"
          onClick={() => navigate('/dashboard')}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-destructive">{error || 'Poll not found'}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const totalVotes = poll.options.reduce((sum, opt) => sum + (opt.votes || 0), 0)
  const status = computeStatus(poll)
  const canVote = status === 'open' && currentUser && (!hasVoted || poll.allowVoteEdit)

  const getTypeLabel = (type: PollType) => {
    switch (type) {
      case 'yesno':
        return 'Yes/No'
      case 'single':
        return 'Single Choice'
      case 'multiple':
        return 'Multiple Choice'
      case 'approval':
        return 'Approval Voting'
      default:
        return type
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button
        variant="ghost"
        onClick={() => navigate('/dashboard')}
        className="mb-4"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Dashboard
      </Button>

      {error && (
        <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-md bg-green-500/15 p-3 text-sm text-green-700 dark:text-green-400 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {success}
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="text-2xl mb-2">{poll.title}</CardTitle>
              {poll.description && (
                <CardDescription className="mb-2">{poll.description}</CardDescription>
              )}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline">{getTypeLabel(poll.type)}</Badge>
                {status === 'open' && <Badge variant="default">Open</Badge>}
                {status === 'scheduled' && (
                  <Badge variant="secondary">
                    <Clock className="mr-1 h-3 w-3" />
                    Scheduled
                  </Badge>
                )}
                {status === 'closed' && (
                  <Badge variant="outline">
                    <Lock className="mr-1 h-3 w-3" />
                    Closed
                  </Badge>
                )}
                {poll.anonymous && <Badge variant="outline">Anonymous</Badge>}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {canVote ? (
            <>
              <div className="space-y-3">
                {poll.options.map((option) => {
                  const isSelected = selectedOptions.includes(option.id)
                  const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0

                  return (
                    <div
                      key={option.id}
                      className={cn(
                        'rounded-lg border-2 p-4 transition-all cursor-pointer',
                        isSelected
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      )}
                      onClick={() => handleOptionToggle(option.id)}
                    >
                      <div className="flex items-center gap-3">
                        {poll.type === 'multiple' || poll.type === 'approval' ? (
                          <Checkbox
                            checked={isSelected}
                            onChange={() => handleOptionToggle(option.id)}
                            disabled={voting}
                          />
                        ) : (
                          <div
                            className={cn(
                              'h-4 w-4 rounded-full border-2 flex items-center justify-center',
                              isSelected
                                ? 'border-primary bg-primary'
                                : 'border-muted-foreground'
                            )}
                          >
                            {isSelected && (
                              <div className="h-2 w-2 rounded-full bg-primary-foreground" />
                            )}
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{option.text}</span>
                            <span className="text-sm text-muted-foreground">
                              {option.votes} votes
                              {totalVotes > 0 && ` (${percentage.toFixed(1)}%)`}
                            </span>
                          </div>
                          {totalVotes > 0 && (
                            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                              <div
                                className="h-full bg-primary transition-all"
                                style={{ width: `${percentage}%` }}
                                role="progressbar"
                                aria-valuenow={percentage}
                                aria-valuemin={0}
                                aria-valuemax={100}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="pt-4 border-t space-y-2">
                {hasVoted && poll.allowVoteEdit && (
                  <div className="rounded-md bg-yellow-500/15 p-2 text-sm text-yellow-700 dark:text-yellow-400 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    You have already voted. You can change your vote.
                  </div>
                )}
                <Button
                  onClick={handleVoteClick}
                  disabled={voting || selectedOptions.length === 0}
                  className="w-full"
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  {voting
                    ? 'Submitting...'
                    : selectedOptions.length === 0
                    ? 'Select an option to vote'
                    : hasVoted
                    ? `Update Vote${selectedOptions.length > 1 ? 's' : ''}`
                    : `Submit Vote${selectedOptions.length > 1 ? 's' : ''}`}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-3">
                {poll.options.map((option) => {
                  const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0

                  return (
                    <div key={option.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{option.text}</span>
                        <span className="text-sm text-muted-foreground">
                          {option.votes} votes
                          {totalVotes > 0 && ` (${percentage.toFixed(1)}%)`}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${percentage}%` }}
                          role="progressbar"
                          aria-valuenow={percentage}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Total votes: <span className="font-medium">{totalVotes}</span>
                </p>
                {!currentUser && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Please log in to vote
                  </p>
                )}
                {status === 'closed' && (
                  <p className="text-sm text-muted-foreground mt-2">
                    This poll is closed
                  </p>
                )}
                {status === 'scheduled' && (
                  <p className="text-sm text-muted-foreground mt-2">
                    This poll is scheduled to open later
                  </p>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Live Results */}
      {poll && (
        <PollResults
          pollType={poll.type}
          options={poll.options}
          totalVotes={poll.options.reduce((sum, opt) => sum + (opt.votes || 0), 0)}
          anonymous={poll.anonymous}
          votes={allVotes.map((vote) => ({
            userId: vote.userId,
            optionIds: vote.optionIds || [],
            value: vote.value,
          }))}
        />
      )}

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {hasVoted ? 'Update Your Vote?' : 'Confirm Your Vote'}
            </DialogTitle>
            <DialogDescription>
              {hasVoted
                ? 'Are you sure you want to change your vote? This action cannot be undone if vote editing is disabled later.'
                : 'Are you sure you want to submit your vote? This action cannot be undone.'}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm font-medium mb-2">Your selection:</p>
            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
              {selectedOptions.map((optionId) => {
                const option = poll?.options.find((opt) => opt.id === optionId)
                return <li key={optionId}>{option?.text || optionId}</li>
              })}
            </ul>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={voting}
            >
              Cancel
            </Button>
            <Button onClick={submitVote} disabled={voting}>
              {voting ? 'Submitting...' : hasVoted ? 'Update Vote' : 'Submit Vote'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

