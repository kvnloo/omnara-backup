import { isAgentActive, useAgentQuery } from '@omnara/react'
import type { Agent } from '@omnara/sdk'
import { Link } from '@tanstack/react-router'

import { AgentIcon } from '@/components/agents/AgentIcon'
import { agentIcon, profileIcon } from '@/lib/agent-icon'
import {
  type AgentViewMode,
  agentViewPaths,
  usePreferredAgentViewPath,
} from '@/lib/agent-view-mode'
import { cn } from '@/lib/utils'

const referenceLinkClass = 'flex min-w-0 items-center gap-1.5 hover:underline'
const referenceIconClass = 'size-4 rounded-[2px]'

export function ProfileReferenceLink({
  projectId,
  profileId,
  name,
  className,
}: {
  projectId: string
  profileId: string
  name: string
  className?: string
}) {
  return (
    <Link
      to="/projects/$projectId/agent-profiles/$profileId"
      params={{ projectId, profileId }}
      className={cn(referenceLinkClass, className)}
    >
      <AgentIcon icon={profileIcon(profileId)} className={referenceIconClass} />
      <span className="truncate">{name}</span>
    </Link>
  )
}

export function AgentReferenceLink({
  agent,
  name,
  view,
}: {
  agent: Agent
  name: string
  view?: AgentViewMode
}) {
  const preferredPath = usePreferredAgentViewPath()
  return (
    <Link
      to={view ? agentViewPaths[view] : preferredPath}
      params={{ projectId: agent.project_id, agentId: agent.id }}
      className={referenceLinkClass}
    >
      <AgentIcon
        icon={agentIcon(agent.agent_profile_id, agent.id)}
        animated={isAgentActive(agent)}
        className={referenceIconClass}
      />
      <span className="truncate">{name}</span>
    </Link>
  )
}

export function FetchedAgentReferenceLink({
  orgId,
  projectId,
  agentId,
  view,
}: {
  orgId: string
  projectId: string
  agentId: string
  view?: AgentViewMode
}) {
  const preferredPath = usePreferredAgentViewPath()
  const { data } = useAgentQuery(orgId, projectId, agentId)
  if (!data) {
    return (
      <Link
        to={view ? agentViewPaths[view] : preferredPath}
        params={{ projectId, agentId }}
        className="truncate font-mono text-xs hover:underline"
      >
        {agentId}
      </Link>
    )
  }
  return <AgentReferenceLink agent={data.agent} name={data.agent.name || 'Agent'} view={view} />
}
