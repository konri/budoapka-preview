import {
  Dimensions,
  Image,
  ListRenderItemInfo,
  View,
  ViewToken,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import HeaderNav from '@components/shared/HeaderNav'
import SwitchSelector from 'react-native-switch-selector'
import { Spinner } from '@ui-kitten/components'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocalSearchParams, useRouter } from 'expo-router'
import Colors from '@constants/colors'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Card } from '@components/Card/Card'
import PrimaryButton from '@components/Button/Button'
import Divider from '@components/shared/Divider'
import Title from '@components/shared/Title'
import { useSubscription } from '@app/(withoutDrawer)/subscription/useSubscription'
import CardSlider from '@components/CardSlider/CardSlider'
import BulletPagination from '@components/BulletPagination/BulletPagination'
import { SuccessModalType } from '@app/(withoutDrawer)/successModal'
import Toast from 'react-native-toast-message'
import { useCompanyDetails } from '@/services/useCompanyDetails'
import { SubscriptionPackage } from '@/apollo/queries/subscription.schema'

export enum SelectorBy {
  month = 0,
  year = 1,
}

export enum SubscriptionCardType {
  free = 'free',
  enterprise = 'enterprise',
  normal = 'normal',
}

export interface SubscriptionCard {
  id: string
  title: string
  identifier: string
  paymentCode: string
  type: SubscriptionCardType
  selector: SelectorBy
  price: number
  currency: string
  amountUsers: number
  subscriptionPackage?: SubscriptionPackage
}

const SubscriptionCardItem = ({
  item: { title, type, selector, price, currency, amountUsers },
}: {
  item: SubscriptionCard
}) => {
  const { t } = useTranslation()
  const titlePrice = useMemo(() => {
    switch (type) {
      case SubscriptionCardType.free:
        return t('Subscription.description.freeTitle')
      case SubscriptionCardType.enterprise:
        return t('Subscription.description.askForPrice')
      case SubscriptionCardType.normal: {
        const pricePerMonth = selector === SelectorBy.month ? price : price / 12
        const pricePerUser = pricePerMonth / amountUsers
        return `${parseFloat(pricePerUser).toFixed(2)} ${currency}`
      }
      default:
        return ''
    }
  }, [type, price, amountUsers])

  const subTitlePrice = useMemo(() => {
    switch (type) {
      case SubscriptionCardType.free:
        return t('Subscription.description.free')
      case SubscriptionCardType.enterprise:
        return ''
      case SubscriptionCardType.normal:
        return t('Subscription.description.paid')
      default:
        return ''
    }
  }, [type])

  const description = useMemo(() => {
    switch (type) {
      case SubscriptionCardType.free:
        return ''
      case SubscriptionCardType.enterprise:
        return t('Subscription.description.contact')
      case SubscriptionCardType.normal: {
        const pricePerMonth = selector === SelectorBy.month ? price : price / 12
        return t('Subscription.description.total', {
          amount: parseFloat(pricePerMonth).toFixed(2),
          currency,
        })
      }
      default:
        return ''
    }
  }, [type, currency, selector])

  const subDescription = useMemo(() => {
    switch (type) {
      case SubscriptionCardType.normal: {
        const key =
          selector === SelectorBy.month
            ? 'Subscription.description.billedMonthly'
            : 'Subscription.description.billedYearly'
        return t(key)
      }
      case SubscriptionCardType.free:
      case SubscriptionCardType.enterprise:
      default:
        return ''
    }
  }, [type, selector])

  const users = useMemo(() => {
    switch (type) {
      case SubscriptionCardType.enterprise:
        return t('Subscription.description.usersCustom')
      case SubscriptionCardType.free:
      case SubscriptionCardType.normal: {
        const key =
          amountUsers > 1
            ? 'Subscription.description.users'
            : 'Subscription.description.user'
        return t(key, { amount: amountUsers })
      }
      default:
        return 1
    }
  }, [amountUsers, type])
  return (
    <Card>
      <View className="flex flex-col justify-between h-full">
        <View className="h-20% flex justify-center items-center ">
          <Text variant={TextVariantTypes.DEFAULT_36}>{title}</Text>
        </View>
        <Divider />
        <View className="h-50% flex justify-center items-center ">
          <Title
            size={
              type === SubscriptionCardType.free ? undefined : 'text-small50'
            }
            style={{ color: Colors.mainAccent }}
          >
            {titlePrice}
          </Title>
          <View className="-mt-5">
            <Text variant={TextVariantTypes.DEFAULT_16}>{subTitlePrice}</Text>
          </View>
          <View className="mt-5 flex justify-center items-center">
            <Text variant={TextVariantTypes.DEFAULT_16}>{description}</Text>
            <Text variant={TextVariantTypes.DEFAULT_16}>{subDescription}</Text>
          </View>
        </View>
        <Divider />
        <View className="h-30% flex justify-center items-center ">
          <View className="py-4">
            <Text variant={TextVariantTypes.DEFAULT_16}>{users}</Text>
          </View>

          <Text variant={TextVariantTypes.DEFAULT_16}>
            {t('Subscription.description.project')}
          </Text>
          <View className="py-4">
            <Text variant={TextVariantTypes.DEFAULT_16}>
              {t('Subscription.description.clients')}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  )
}

const Subscription = () => {
  const { t } = useTranslation()
  const { getOwnCompanyState } = useCompanyDetails()
  const [selectorBy, setSelectorBy] = useState<SelectorBy>(SelectorBy.year)
  const { data, loading, setFreePlan } = useSubscription({ selectorBy })
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [selectedCardItem, setSelectedCardItem] = useState<SubscriptionCard>()
  const [disabled, setDisabled] = useState(false)
  const router = useRouter()
  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  const { canGoBack } = useLocalSearchParams<{
    canGoBack?: boolean
  }>()

  const handleViewableItemsChanged = ({
    viewableItems,
  }: {
    viewableItems: ViewToken[]
  }) => {
    console.log('pkb734', viewableItems)
    setSelectedIndex(viewableItems[0].index || 0)
    setSelectedCardItem(viewableItems[0].item as SubscriptionCard)
  }

  useEffect(() => {
    setSelectedCardItem(data[selectedIndex])
  }, [data, selectedIndex, selectorBy])

  const buttonLabel = useMemo(() => {
    if (!selectedCardItem) {
      return ''
    }
    switch (selectedCardItem.type) {
      case SubscriptionCardType.free:
        return t('Subscription.button.freePlan')
      case SubscriptionCardType.normal:
        return t('Subscription.button.choose')
      case SubscriptionCardType.enterprise:
        return t('Subscription.button.enterprise')
      default:
        return ''
    }
  }, [selectedCardItem])

  const onAction = useCallback(() => {
    setDisabled(true)
    switch (selectedCardItem?.type) {
      case SubscriptionCardType.free:
        setFreePlan()
          .then(() => {
            getOwnCompanyState().then(() => {
              router.push({
                pathname: '/successModal',
                params: { canGoBack: false, type: SuccessModalType.freeTrial },
              })
            })
          })
          .catch(() => {
            Toast.show({
              type: 'error',
              text1: t('Subscription.error.free'),
              position: 'bottom',
            })
          })
          .finally(() => {
            setDisabled(false)
          })
        break
      case SubscriptionCardType.normal:
        router.push({
          pathname: '/subscription/confirmation',
          params: { subscriptionCard: JSON.stringify(selectedCardItem) },
        })
        setDisabled(false)
        break
      case SubscriptionCardType.enterprise:
        router.push({
          pathname: '/subscription/enterpriseForm',
        })
        setDisabled(false)
        break
      default:
        console.error('Invalid card type')
        break
    }
  }, [selectedCardItem])
  return (
    <View className="flex-1 bg-mainBg">
      {canGoBack && (
        <View className="px-2">
          <HeaderNav label="" goBackCallback={goBack} />
        </View>
      )}
      <View className="flex flex-1 pb-10  justify-between">
        <View className="px-4 flex flex-row items-center justify-between">
          <Text variant={TextVariantTypes.DEFAULT_16}>
            {t('Subscription.switcher.plan')}
          </Text>
          <View className="w-1/2">
            <SwitchSelector
              initial={SelectorBy.year}
              onPress={setSelectorBy}
              textColor={Colors.neutral}
              selectedColor={Colors.mainBg}
              buttonColor={Colors.mainAccent}
              borderColor={Colors.neutral}
              hasPadding
              options={[
                {
                  label: t('Subscription.switcher.month'),
                  value: SelectorBy.month,
                },
                {
                  label: t('Subscription.switcher.year'),
                  value: SelectorBy.year,
                },
              ]}
              testID="gender-switch-selector"
              accessibilityLabel="gender-switch-selector"
            />
          </View>
        </View>

        {loading && (
          <View className="h-80% py-4 px-4">
            <Card>
              <View className="w-full h-full flex justify-center items-center">
                <Spinner status={'warning'} />
              </View>
            </Card>
          </View>
        )}

        {!loading && (
          <>
            <View className="h-80% py-4">
              <CardSlider
                data={data}
                handleViewableItemsChanged={handleViewableItemsChanged}
                renderItemComponent={SubscriptionCardItem}
              />
              <View className="mt-4">
                <BulletPagination
                  selectedIndex={selectedIndex}
                  amount={data.length}
                />
              </View>
            </View>
            <View className="py-4 px-4">
              <PrimaryButton
                text={buttonLabel}
                disabled={disabled}
                onPress={onAction}
              />
            </View>
          </>
        )}
      </View>
    </View>
  )
}

export default Subscription
