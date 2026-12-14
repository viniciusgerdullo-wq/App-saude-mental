import { Card, Screen, T } from '@/components/ui';
import { useTheme } from '@/theme/ThemeContext';

export default function Comunidade() {
  const { c } = useTheme();
  return (
    <Screen>
      <T v="title">Comunidade</T>
      <T color={c.ink2}>Anônima, só para maiores de 18, moderada antes de publicar.</T>
      <Card>
        <T v="h3">Chega em uma próxima etapa</T>
        <T v="small">Salas por tema, apelido anônimo, ler grátis e postar no Amena+. Toda postagem passa pela moderação antes de aparecer. A comunidade não é serviço de emergência.</T>
      </Card>
    </Screen>
  );
}
