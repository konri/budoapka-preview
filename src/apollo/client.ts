import { setContext } from '@apollo/client/link/context'
import { Config } from '@config/appConfig'
import * as SecureStore from 'expo-secure-store'
import { ApolloClient, createHttpLink, InMemoryCache } from '@apollo/client'

const httpLink = createHttpLink({
  uri: `${Config.API_URL}/graphql`,
})

const authLink = setContext(async (_, { headers }) => {
  const accessToken = await SecureStore.getItemAsync(Config.TOKEN_KEY)
  return {
    headers: {
      ...headers,
      authorization: accessToken ? `Bearer ${accessToken}` : '',
    },
  }
})

export const apolloClient = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
})
