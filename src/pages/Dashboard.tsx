import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PlusCircle, FileText, Clock, Lock } from 'lucide-react'
import { collection, query, orderBy, getDocs, Timestamp } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { useTranslation } from '@/i18n/context'
import { PollType, PollStatus } from '@/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface Poll {
  id: string
  title: string
  description?: string
  type: PollType
  options: Array<{ id: string; text: string; votes: number }>
  createdBy: string
  createdAt: Timestamp
  status: PollStatus
  openDate: Timestamp | null
  closeDate: Timestamp | null
  totalVotes?: number
}

export default function Dashboard() {
  const { currentUser } = useAuth()
  const { t } = useTranslation()
  const [openPolls, setOpenPolls] = useState<Poll[]>([])
  const [myPolls, setMyPolls] = useState<Poll[]>([])
  const [upcomingAndClosedPolls, setUpcomingAndClosedPolls] = useState<Poll[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Compute status based on dates
  const computeStatus = (poll: any): PollStatus => {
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

  useEffect(() => {
    const fetchPolls = async () => {
      try {
        setLoading(true)
        const pollsRef = collection(firestore, 'polls')

        // Try to order by createdAt, fallback to simple query if index doesn't exist
        let querySnapshot
        try {
          const q = query(pollsRef, orderBy('createdAt', 'desc'))
          querySnapshot = await getDocs(q)
        } catch (indexError: any) {
          if (indexError.code === 'failed-precondition') {
            console.warn('Firestore index not found. Fetching polls without ordering.')
            querySnapshot = await getDocs(pollsRef)
          } else {
            throw indexError
          }
        }

        const allPolls: Poll[] = []
        querySnapshot.forEach((doc) => {
          const data = doc.data()
          const totalVotes = data.options?.reduce(
            (sum: number, opt: { votes: number }) => sum + (opt.votes || 0),
            0
          )

          // Compute status if not present
          const status = data.status || computeStatus(data)

          allPolls.push({
            id: doc.id,
            ...data,
            totalVotes,
            status,
          } as Poll)
        })

        // Sort polls into categories
        const open: Poll[] = []
        const my: Poll[] = []
        const upcomingAndClosed: Poll[] = []

        allPolls.forEach((poll) => {
          // Recompute status to ensure accuracy
          const pollStatus = computeStatus(poll)

          // My polls (created by current user)
          if (currentUser && poll.createdBy === currentUser.uid) {
            my.push(poll)
          }

          // Open polls
          if (pollStatus === 'open') {
            open.push(poll)
          }

          // Upcoming and closed polls
          if (pollStatus === 'scheduled' || pollStatus === 'closed') {
            upcomingAndClosed.push(poll)
          }
        })

        setOpenPolls(open)
        setMyPolls(my)
        setUpcomingAndClosedPolls(upcomingAndClosed)
      } catch (err: any) {
        console.error('Error fetching polls:', err)
        setError(t('dashboard.loadError') || 'Failed to load polls. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchPolls()
  }, [currentUser])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.title')}</h1>
            <p className="text-muted-foreground">
              {t('dashboard.subtitle')}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
            <p className="text-muted-foreground">{t('common.loading')}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.title')}</h1>
          <p className="text-muted-foreground">
            {t('dashboard.subtitle')}
          </p>
        </div>
        <Button asChild>
          <Link to="/polls/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            {t('dashboard.newPoll')}
          </Link>
        </Button>
      </div>

      {error && (
        <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="space-y-8">
        {/* Open Polls Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">{t('dashboard.openPolls')}</h2>
            <Badge variant="secondary">{openPolls.length}</Badge>
          </div>
          {openPolls.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {openPolls.map((poll) => (
                <PollCard key={poll.id} poll={poll} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <FileText className="h-10 w-10 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">{t('dashboard.noOpenPolls')}</p>
              </CardContent>
            </Card>
          )}
        </section>

        {/* My Polls Section */}
        {currentUser && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-5 w-5 text-primary" />
              <h2 className="text-2xl font-semibold">{t('dashboard.myPolls')}</h2>
              <Badge variant="secondary">{myPolls.length}</Badge>
            </div>
            {myPolls.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {myPolls.map((poll) => (
                  <PollCard key={poll.id} poll={poll} isOwner />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <FileText className="h-10 w-10 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground mb-4">
                    {t('dashboard.noMyPolls')}
                  </p>
                  <Button asChild size="sm">
                    <Link to="/polls/new">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      {t('dashboard.newPoll')}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </section>
        )}

        {/* Upcoming and Closed Polls Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-2xl font-semibold">{t('dashboard.upcomingAndClosed')}</h2>
            <Badge variant="outline">{upcomingAndClosedPolls.length}</Badge>
          </div>
          {upcomingAndClosedPolls.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcomingAndClosedPolls.map((poll) => (
                <PollCard key={poll.id} poll={poll} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <Lock className="h-10 w-10 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  {t('dashboard.noScheduledOrClosed')}
                </p>
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </div>
  )
}

interface PollCardProps {
  poll: Poll
  isOwner?: boolean
}

function PollCard({ poll, isOwner }: PollCardProps) {
  const { t } = useTranslation()
  
  const getStatusBadge = (status: PollStatus) => {
    switch (status) {
      case 'open':
        return <Badge variant="default">{t('poll.open')}</Badge>
      case 'scheduled':
        return <Badge variant="secondary">{t('poll.scheduled')}</Badge>
      case 'closed':
        return <Badge variant="outline">{t('poll.closed')}</Badge>
      default:
        return null
    }
  }

  const getTypeLabel = (type: PollType) => {
    switch (type) {
      case 'yesno':
        return t('poll.yesNoLabel')
      case 'single':
        return t('poll.singleChoiceLabel')
      case 'multiple':
        return t('poll.multipleChoiceLabel')
      case 'approval':
        return t('poll.approvalLabel')
      default:
        return type
    }
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-2 flex-1">{poll.title}</CardTitle>
          {getStatusBadge(poll.status)}
        </div>
        <CardDescription className="space-y-1">
          <div>{poll.totalVotes || 0} {t('dashboard.totalVotes')}</div>
          <div className="text-xs">{getTypeLabel(poll.type)}</div>
          {isOwner && <div className="text-xs text-primary">{t('poll.yourPoll')}</div>}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" asChild className="w-full">
          <Link to={`/polls/${poll.id}`}>
            <FileText className="mr-2 h-4 w-4" />
            {poll.status === 'closed' ? t('dashboard.viewResults') : t('dashboard.viewPoll')}
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

