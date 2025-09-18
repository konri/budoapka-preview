import { useMutation, useQuery } from '@apollo/client'
import {
  GetSubscriptionPlansResponse,
  SAVE_SUBSCRIPTION_DETAILS,
  SET_FREE_PLAN,
  SubscribePlanTime,
  SubscriptionPackage,
  SUBSCRIPTIONS,
} from '@/apollo/queries/subscription.schema'
import {
  SelectorBy,
  SubscriptionCard,
  SubscriptionCardType,
} from '@app/(withoutDrawer)/subscription/index'
import { useEffect, useMemo, useState } from 'react'
import Purchases, { PurchasesPackage } from 'react-native-purchases'
import { Config } from '@config/appConfig'
import { Platform } from 'react-native'

interface UseSubscriptionProps {
  selectorBy: SelectorBy
  code?: string
}

type SubscriptionPlansBySelectorBy = {
  [key in SelectorBy]: SubscriptionPackage[]
}

export const useSubscription = ({
  selectorBy,
  code = '',
}: UseSubscriptionProps) => {
  const [subscriptionPricesLoading, setSubscriptionPricesLoading] =
    useState(true)
  const [subscriptionPrices, setSubscriptionPrices] =
    useState<SubscriptionPlansBySelectorBy>({
      [SelectorBy.month]: [],
      [SelectorBy.year]: [],
    })
  const { data, loading, refetch } = useQuery<GetSubscriptionPlansResponse>(
    SUBSCRIPTIONS,
    {
      fetchPolicy: 'no-cache',
    },
  )

  useEffect(() => {
    const getSubscriptionPlans =
      async (): Promise<SubscriptionPlansBySelectorBy> => {
        try {
          const offerings = await Purchases.getOfferings()
          if (offerings.all !== null) {
            const availablePackages: Array<any> = Object.keys(
              offerings.all,
            ).reduce((acc, key) => {
              return [...acc, ...offerings.all[key].availablePackages]
            }, [])
            // const availablePackages = subscriptionPlans.availablePackages
            return {
              [SelectorBy.month]: availablePackages.filter(
                (plan: SubscriptionPackage) =>
                  plan.packageType == SubscribePlanTime.MONTHLY,
              ),
              [SelectorBy.year]: availablePackages.filter(
                (plan: SubscriptionPackage) =>
                  plan.packageType == SubscribePlanTime.ANNUALLY,
              ),
            }
          }
        } catch (e) {
          console.log('getSubscriptionPlans error', JSON.stringify(e))
          return {
            [SelectorBy.month]: [],
            [SelectorBy.year]: [],
          }
        }
      }
    setSubscriptionPricesLoading(true)
    getSubscriptionPlans().then((res) => {
      setSubscriptionPrices(res)
      setSubscriptionPricesLoading(false)
    })
  }, [])

  const subscriptionDataPerSelector: SubscriptionCard[] = useMemo(() => {
    const subscriptionPricesPerSelector = subscriptionPrices[selectorBy]
    const freePlan = data?.subscriptionPlans?.find(
      (plan) => plan.paymentCode === 'free',
    )
    const withoutFreePlan =
      data?.subscriptionPlans?.filter((plan) => plan.paymentCode !== 'free') ||
      []

    const subscriptionData = withoutFreePlan.map((plan) => {
      const identifier = `${plan.paymentCode}${code}_${selectorBy === SelectorBy.month ? 'm' : 'y'}`
      const subscriptionPrice = subscriptionPricesPerSelector.find((price) => {
        if (Platform.OS === 'ios') {
          return price.product.identifier === identifier
        }
        const [productCode] = price.product.identifier.split(':')
        return productCode === identifier
      })
      return {
        id: plan.id,
        title: plan.name,
        identifier,
        paymentCode: plan.paymentCode,
        type: SubscriptionCardType.normal,
        selector: selectorBy,
        price: subscriptionPrice?.product.price || 0,
        currency: subscriptionPrice?.product.currencyCode || '',
        amountUsers: plan.amountMembers,
        subscriptionPackage: subscriptionPrice,
      }
    })

    if (freePlan) {
      subscriptionData.push({
        id: freePlan.id,
        title: freePlan.name,
        type: SubscriptionCardType.free,
        identifier: SubscriptionCardType.free,
        paymentCode: SubscriptionCardType.free,
        selector: selectorBy,
        price: 0,
        currency: subscriptionPricesPerSelector[0]?.product.currencyCode || '',
        amountUsers: freePlan.amountMembers,
        subscriptionPackage: undefined,
      })
    }

    subscriptionData.push({
      id: 'enterprise',
      title: 'Enterprise',
      type: SubscriptionCardType.enterprise,
      identifier: SubscriptionCardType.enterprise,
      paymentCode: SubscriptionCardType.enterprise,
      selector: selectorBy,
      price: 0,
      currency: subscriptionPricesPerSelector[0]?.product.currency_code || '',
      amountUsers: 0,
      subscriptionPackage: undefined,
    })
    return subscriptionData
  }, [subscriptionPrices, selectorBy, data, code])

  const [setFreePlan] = useMutation(SET_FREE_PLAN)
  const [updateSubscription] = useMutation(SAVE_SUBSCRIPTION_DETAILS)

  const purchaseSubscription = async (
    purchasePackage: PurchasesPackage,
    paymentId: string,
    promoCode: string,
  ) => {
    try {
      const { customerInfo } = await Purchases.purchasePackage(purchasePackage)
      console.log('purchase info', customerInfo)
      if (
        typeof customerInfo.entitlements.active[Config.PURCHASE_ENTITLEMENT] !==
        'undefined'
      ) {
        console.log('purchase success', customerInfo)
        await updateSubscription({
          variables: {
            startDate: customerInfo.originalPurchaseDate
              ? customerInfo.originalPurchaseDate
              : '',
            endDate: customerInfo.latestExpirationDate
              ? customerInfo.latestExpirationDate
              : '',
            firstSeen: customerInfo.firstSeen,
            promoCode: promoCode,
            originalAppUserId: customerInfo.originalAppUserId,
            paymentId,
            store:
              customerInfo.entitlements.active[Config.PURCHASE_ENTITLEMENT]
                .store ||
              customerInfo.entitlements.all[Config.PURCHASE_ENTITLEMENT].store,
            identifier: purchasePackage.product.identifier,
            autoRenewal:
              customerInfo.entitlements.active[Config.PURCHASE_ENTITLEMENT]
                .willRenew ||
              customerInfo.entitlements.all[Config.PURCHASE_ENTITLEMENT]
                .willRenew,
          },
        })
        return true
      }
      return false
    } catch (e) {
      console.log('purchase error', JSON.stringify(e))
      return false
    }
  }

  const restoreSubscription = async () => {
    const purchaserInfo = await Purchases.restorePurchases()
    if (
      typeof purchaserInfo.entitlements.active[Config.PURCHASE_ENTITLEMENT] !==
      'undefined'
    ) {
      console.log('restore success', purchaserInfo)
      await updateSubscription({
        variables: {
          startDate: purchaserInfo.originalPurchaseDate
            ? purchaserInfo.originalPurchaseDate
            : '',
          endDate: purchaserInfo.latestExpirationDate
            ? purchaserInfo.latestExpirationDate
            : '',
          firstSeen: purchaserInfo.firstSeen,
          promoCode: '',
          originalAppUserId: purchaserInfo.originalAppUserId,
          paymentId:
            purchaserInfo.entitlements.active[
              Config.PURCHASE_ENTITLEMENT
            ].productIdentifier.split('_')[0] || '',
          store:
            purchaserInfo.entitlements.active[Config.PURCHASE_ENTITLEMENT]
              .store ||
            purchaserInfo.entitlements.all[Config.PURCHASE_ENTITLEMENT].store,
          identifier:
            purchaserInfo.entitlements.active[Config.PURCHASE_ENTITLEMENT]
              .identifier,
          autoRenewal:
            purchaserInfo.entitlements.active[Config.PURCHASE_ENTITLEMENT]
              .willRenew ||
            purchaserInfo.entitlements.all[Config.PURCHASE_ENTITLEMENT]
              .willRenew,
        },
      })
      return true
    }
    return false
  }

  const getActiveSubscriptionAndUpdate = async () => {
    const purchaserInfo = await Purchases.getCustomerInfo()
    if (
      typeof purchaserInfo.entitlements.active[Config.PURCHASE_ENTITLEMENT] !==
      'undefined'
    ) {
      console.log('restore success', purchaserInfo)
      await updateSubscription({
        variables: {
          startDate: purchaserInfo.originalPurchaseDate
            ? purchaserInfo.originalPurchaseDate
            : '',
          endDate: purchaserInfo.latestExpirationDate
            ? purchaserInfo.latestExpirationDate
            : '',
          firstSeen: purchaserInfo.firstSeen,
          promoCode: '',
          originalAppUserId: purchaserInfo.originalAppUserId,
          paymentId:
            purchaserInfo.entitlements.active[
              Config.PURCHASE_ENTITLEMENT
            ].productIdentifier.split('_')[0] || '',
          store:
            purchaserInfo.entitlements.active[Config.PURCHASE_ENTITLEMENT]
              .store ||
            purchaserInfo.entitlements.all[Config.PURCHASE_ENTITLEMENT].store,
          identifier:
            purchaserInfo.entitlements.active[Config.PURCHASE_ENTITLEMENT]
              .identifier,
          autoRenewal:
            purchaserInfo.entitlements.active[Config.PURCHASE_ENTITLEMENT]
              .willRenew ||
            purchaserInfo.entitlements.all[Config.PURCHASE_ENTITLEMENT]
              .willRenew,
        },
      })
      return true
    }
    return false
  }
  return {
    loading: loading || subscriptionPricesLoading,
    data: subscriptionDataPerSelector,
    setFreePlan,
    purchaseSubscription,
    restoreSubscription,
    getActiveSubscriptionAndUpdate,
  }
}
