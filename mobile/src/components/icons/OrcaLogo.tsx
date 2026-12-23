import Svg, { Path } from 'react-native-svg'
import { useMobileColors } from '../../theme/use-mobile-color-scheme'

type Props = {
  size?: number
  color?: string
}

export function OrcaLogo({ size = 24, color: colorProp }: Props) {
  const colors = useMobileColors()
  const color = colorProp ?? colors.textPrimary
  const aspectRatio = 318.6 / 202.67
  const width = size * aspectRatio
  return (
    <Svg width={width} height={size} viewBox="0 0 318.60232 202.66667">
      <Path
        fill={color}
        d="M14 132 124 6 181 71 128 132Z M144 132 221 44 304 132Z M38 148H280A8 8 0 0 1 280 164H38A8 8 0 0 1 38 148Z M98 180H220A8 8 0 0 1 220 196H98A8 8 0 0 1 98 180Z"
      />
    </Svg>
  )
}
