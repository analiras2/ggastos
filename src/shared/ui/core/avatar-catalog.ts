import avatar01 from '@/assets/avatars/avatar-01.webp';
import avatar02 from '@/assets/avatars/avatar-02.webp';
import avatar03 from '@/assets/avatars/avatar-03.webp';
import avatar04 from '@/assets/avatars/avatar-04.webp';
import avatar05 from '@/assets/avatars/avatar-05.webp';
import avatar06 from '@/assets/avatars/avatar-06.webp';
import avatar07 from '@/assets/avatars/avatar-07.webp';
import avatar08 from '@/assets/avatars/avatar-08.webp';
import avatar09 from '@/assets/avatars/avatar-09.webp';
import avatar10 from '@/assets/avatars/avatar-10.webp';
import avatar11 from '@/assets/avatars/avatar-11.webp';
import avatar12 from '@/assets/avatars/avatar-12.webp';
import avatar13 from '@/assets/avatars/avatar-13.webp';
import avatar15 from '@/assets/avatars/avatar-15.webp';
import avatar16 from '@/assets/avatars/avatar-16.webp';
import avatar17 from '@/assets/avatars/avatar-17.webp';
import avatar18 from '@/assets/avatars/avatar-18.webp';
import avatar19 from '@/assets/avatars/avatar-19.webp';
import avatar20 from '@/assets/avatars/avatar-20.webp';
import avatar21 from '@/assets/avatars/avatar-21.webp';
import avatar23 from '@/assets/avatars/avatar-23.webp';
import avatar24 from '@/assets/avatars/avatar-24.webp';
import avatar25 from '@/assets/avatars/avatar-25.webp';
import avatar26 from '@/assets/avatars/avatar-26.webp';
import avatar27 from '@/assets/avatars/avatar-27.webp';
import avatar28 from '@/assets/avatars/avatar-28.webp';
import avatar29 from '@/assets/avatars/avatar-29.webp';
import avatar30 from '@/assets/avatars/avatar-30.webp';

export type AvatarOption = { id: string; label: string; source: string };

// Illustrated avatars the person can pick, in the order of the layout. The id is saved with the
// account, so never reuse one for another picture.
export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: '01', label: 'Pessoa de turbante ao telefone', source: avatar01 },
  { id: '02', label: 'Pessoa regando plantas', source: avatar02 },
  { id: '03', label: 'Pessoa de hijab com mochila', source: avatar03 },
  { id: '04', label: 'Casal com um bebê', source: avatar04 },
  { id: '05', label: 'Casal se olhando', source: avatar05 },
  { id: '06', label: 'Pessoa fazendo tai chi', source: avatar06 },
  { id: '07', label: 'Pessoa tomando uma bebida gelada', source: avatar07 },
  { id: '08', label: 'Pessoa com um buquê de tulipas', source: avatar08 },
  { id: '09', label: 'Drag queen se maquiando', source: avatar09 },
  { id: '10', label: 'Pessoa barbuda com um filhote', source: avatar10 },
  { id: '11', label: 'Pessoa em cadeira de rodas com compras', source: avatar11 },
  { id: '12', label: 'Pessoa de cabelo azul fazendo um sinal', source: avatar12 },
  { id: '13', label: 'Pessoa de óculos escuros com café', source: avatar13 },
  { id: '15', label: 'Pessoa de cabelo cacheado pensativa', source: avatar15 },
  { id: '16', label: 'Pessoa de fones de ouvido', source: avatar16 },
  { id: '17', label: 'Pessoa da saúde de máscara', source: avatar17 },
  { id: '18', label: 'Skatista de capacete', source: avatar18 },
  { id: '19', label: 'Pessoa soldando', source: avatar19 },
  { id: '20', label: 'Pessoa dando aula', source: avatar20 },
  { id: '21', label: 'Pessoa com óculos de realidade virtual', source: avatar21 },
  { id: '23', label: 'Entregador de bicicleta', source: avatar23 },
  { id: '25', label: 'Cantora com microfone', source: avatar25 },
  { id: '26', label: 'Estudante com um lápis', source: avatar26 },
  { id: '27', label: 'Pessoa com uma criança nos ombros', source: avatar27 },
  { id: '28', label: 'Pessoa com três gatos', source: avatar28 },
  { id: '24', label: 'Pessoa com roupa de inverno', source: avatar24 },
  { id: '29', label: 'Grafiteira com spray', source: avatar29 },
  { id: '30', label: 'Pessoa com megafone', source: avatar30 },
];

export function findAvatar(avatarId: string | null): AvatarOption | null {
  return AVATAR_OPTIONS.find((option) => option.id === avatarId) ?? null;
}
