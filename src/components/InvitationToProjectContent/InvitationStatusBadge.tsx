import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Text from "@components/shared/Text";

export enum InvitationStatus {
  SENT = 'sent',
  ACCEPTED = 'accepted',
  EXPIRED = 'expired',
}

const statusConfig: Record<InvitationStatus, { color: string }> = {
  [InvitationStatus.SENT]: { color: 'bg-blue-100 text-blue-700' },
  [InvitationStatus.ACCEPTED]: { color: 'bg-green-100 text-green-700' },
  [InvitationStatus.EXPIRED]: { color: 'bg-red-100 text-red-700' },
}

type Props = {
  status: InvitationStatus
}
export const InvitationStatusBadge: React.FC<Props> = ({ status }) => {
  const config = statusConfig[status]
  const { t } = useTranslation()

  return (
    <Text className={`rounded px-2 py-1 text-xs font-semibold ${config.color} text-center`}>
      {t(`Invitation.status.${status}`)}
    </Text>
  )
}
