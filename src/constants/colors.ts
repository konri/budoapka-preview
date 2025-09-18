import resolveConfig from 'tailwindcss/resolveConfig'
import configModule from 'tailwind.config'

const config = resolveConfig(configModule)

export default {
  ...(config.theme?.colors || {}),
} as { [key: string]: string }

export const avatarColorPalette = [
  {
    id: 'red',
    color: '#f44336',
  },
  {
    id: 'pink',
    color: '#e81e63',
  },
  {
    id: 'purple',
    color: '#9c27b0',
  },
  {
    id: 'deepPurple',
    color: '#673ab7',
  },
  {
    id: 'indigo',
    color: '#3f51b5',
  },
  {
    id: 'blue',
    color: '#2196f3',
  },
  {
    id: 'lightBlue',
    color: '#03a9f4',
  },
  {
    id: 'cyan',
    color: '#00bcd4',
  },
  {
    id: 'teal',
    color: '#009688',
  },
  {
    id: 'green',
    color: '#4caf50',
  },
  {
    id: 'lightGreen',
    color: '#8bc34a',
  },
  {
    id: 'lime',
    color: '#cddc39',
  },
  {
    id: 'yellow',
    color: '#ffeb3b',
  },
  {
    id: 'amber',
    color: '#ffc107',
  },
  {
    id: 'deepOrange',
    color: '#ff5722',
  },
  {
    id: 'brown',
    color: '#795548',
  },
  {
    id: 'gray',
    color: '#9e9e9e',
  },
  {
    id: 'blueGray',
    color: '#607d8b',
  },
  {
    id: 'yellowGray',
    color: '#afa185',
  },
  {
    id: 'pinkGray',
    color: '#af8597',
  },
]
