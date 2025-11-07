import { PollType, PollOption } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart3, Table } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PollResultsProps {
  pollType: PollType
  options: PollOption[]
  totalVotes: number
  anonymous: boolean
  votes?: Array<{
    userId: string | null
    optionIds: string[]
    value?: boolean
  }>
}

export function PollResults({ pollType, options, totalVotes, anonymous, votes = [] }: PollResultsProps) {
  // Calculate percentages
  const optionsWithPercentages = options.map((option) => ({
    ...option,
    percentage: totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0,
  }))

  // Sort by votes (descending)
  const sortedOptions = [...optionsWithPercentages].sort((a, b) => b.votes - a.votes)

  return (
    <div className="space-y-6">
      {/* Results Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Table className="h-5 w-5" />
            <CardTitle>Results</CardTitle>
          </div>
          <CardDescription>
            {totalVotes} total {totalVotes === 1 ? 'vote' : 'votes'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-medium">Option</th>
                  <th className="text-right p-2 font-medium">Votes</th>
                  <th className="text-right p-2 font-medium">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {sortedOptions.map((option) => (
                  <tr key={option.id} className="border-b hover:bg-muted/50">
                    <td className="p-2">{option.text}</td>
                    <td className="text-right p-2 font-medium">{option.votes}</td>
                    <td className="text-right p-2 text-muted-foreground">
                      {option.percentage.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Bar Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            <CardTitle>Vote Distribution</CardTitle>
          </div>
          <CardDescription>Visual representation of votes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sortedOptions.map((option) => (
              <div key={option.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{option.text}</span>
                  <span className="text-sm text-muted-foreground">
                    {option.votes} ({option.percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="h-8 w-full overflow-hidden rounded-full bg-secondary relative">
                  <div
                    className={cn(
                      'h-full transition-all duration-300 flex items-center justify-end pr-2',
                      option.percentage > 0 ? 'bg-primary' : 'bg-muted'
                    )}
                    style={{ width: `${option.percentage}%` }}
                  >
                    {option.percentage > 10 && (
                      <span className="text-xs text-primary-foreground font-medium">
                        {option.percentage.toFixed(1)}%
                      </span>
                    )}
                  </div>
                  {option.percentage <= 10 && option.votes > 0 && (
                    <div className="absolute inset-0 flex items-center pl-2">
                      <span className="text-xs text-muted-foreground font-medium">
                        {option.percentage.toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Voter List (if not anonymous) */}
      {!anonymous && votes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Voters</CardTitle>
            <CardDescription>
              {votes.length} {votes.length === 1 ? 'voter' : 'voters'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {votes.map((vote, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">
                    {vote.userId ? `User: ${vote.userId.substring(0, 8)}...` : 'Anonymous'}
                  </span>
                  <span className="text-muted-foreground">•</span>
                  <span>
                    {pollType === 'yesno'
                      ? vote.value
                        ? 'Yes'
                        : 'No'
                      : vote.optionIds
                          .map((id) => options.find((opt) => opt.id === id)?.text || id)
                          .join(', ')}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}


