import { useQuery } from '@apollo/client'
import Text from '@components/shared/Text'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useUserStore } from '@store/user'
import React, { useRef, useState, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

import { GetNotificationListCountQueryResponse } from '@/apollo/queries/notifications.schema'
import { Action, useActionServiceContext } from '../ActionService/ActionServiceProvider'

export interface HeaderItem {
  slug: string
  name: string
  roles: UserRole[] | boolean
  notificationQuery?: any
}

interface NotificationIconProps {
  query: any
  projectId?: string
}
export const NotificationIcon = ({ query, projectId }: NotificationIconProps) => {
  const { data: notificationCountData, refetch } = useQuery<GetNotificationListCountQueryResponse>(query, {
    fetchPolicy: 'no-cache',
    variables: {
      projectId,
    },
  })
  const { setActionCallback, clearActionCallback } = useActionServiceContext()

  useEffect(() => {
    setActionCallback(Action.NOTIFICATION_AMOUNT_UPDATED, () => {
      console.log('Notification amount updated!')
      refetch()
    })

    return () => {
      clearActionCallback(Action.NOTIFICATION_AMOUNT_UPDATED)
    }
  }, [setActionCallback, clearActionCallback, refetch]) 
  const amount = useMemo(() => {
    if (notificationCountData?.unreadNotificationCount) {
      return notificationCountData?.unreadNotificationCount.count > 99
        ? '99+'
        : notificationCountData?.unreadNotificationCount.count
    }
    return undefined
  }, [notificationCountData])
  if (amount) {
    return (
      <>
        <View className="absolute -right-4 -top-1 flex h-[16px] w-[16px] items-center justify-center rounded-full bg-red lg:flex lg:hidden">
          <Text variant={TextVariantTypes.WHITE_10}>{amount}</Text>
        </View>

        <View className="absolute -right-4 -top-4 hidden h-[20px] w-[20px] items-center justify-center rounded-full bg-red lg:flex">
          <Text variant={TextVariantTypes.WHITE_10}>{amount}</Text>
        </View>
      </>
    )
  }
}

interface HeaderMenuProps {
  items: HeaderItem[]
  selectedTab: string
  projectId?: string
  onSelectedTabChange: (slug: string) => void
}
export const HeaderMenu = ({
  items,
  projectId,
  selectedTab,
  onSelectedTabChange,
}: HeaderMenuProps) => {
  const role = useUserStore((state) => state.role)
  const { t } = useTranslation()
  const scrollViewRef = useRef<ScrollView>(null)
  const [tabPositions, setTabPositions] = useState<Record<string, number>>({})

  useEffect(() => {
    if (tabPositions[selectedTab] !== undefined && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        x: tabPositions[selectedTab],
        animated: true,
      })
    }
  }, [selectedTab, tabPositions])

  const handleLayout = (slug: string, event: any) => {
    const { x } = event.nativeEvent.layout
    setTabPositions((prev) => ({ ...prev, [slug]: x }))
  }

  return (
    <ScrollView horizontal ref={scrollViewRef}>
      <View className="flex min-h-[30px] w-full flex-row items-end gap-7 lg:min-h-[65px]">
        {items
          .filter(
            (item) => item.roles === true || (role && (item.roles as UserRole[]).includes(role))
          )
          .map((item: HeaderItem) => (
            <Pressable
              key={item.slug}
              className="flex h-[25px] w-auto flex-col justify-between lg:min-h-[40px] relative"
              onPress={() => onSelectedTabChange(item.slug)}
              onLayout={(event) => handleLayout(item.slug, event)}>
              {item.notificationQuery && (
                <NotificationIcon query={item.notificationQuery} projectId={projectId} />
              )}
              <Text variant={TextVariantTypes.DEFAULT_12}>{t(item.name)}</Text>
              {item.slug === selectedTab && <View className="absolute bottom-0 lg:bottom-[8px] mt-1 h-1 w-full bg-mainAccent" />}
            </Pressable>
          ))}
      </View>
    </ScrollView>
  )
}
