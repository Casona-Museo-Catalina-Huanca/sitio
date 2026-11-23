import {Box, Card, Container, Flex, Heading, Stack, Text} from '@sanity/ui'
import {AddIcon} from '@sanity/icons/Add'
import {EditIcon} from '@sanity/icons/Edit'
import {ImageIcon} from '@sanity/icons/Image'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {ThListIcon} from '@sanity/icons/ThList'
import {TranslateIcon} from '@sanity/icons/Translate'
import {TrashIcon} from '@sanity/icons/Trash'

// Written for a client who is new to computers: one idea per sentence, usted, and the
// exact button names the Studio shows in Spanish. Keep it in step with the schema and
// structure.ts when either changes.
const SECTIONS: UsageManualSection[] = [
  {
    icon: InfoOutlineIcon,
    title: 'Lo más importante',
    items: [
      'Nada aparece en la página web hasta que haga clic en el botón "Publicar", abajo a la derecha.',
      'Lo que escribe se guarda solo. Si se cierra la ventana, no pierde nada.',
      'Si se equivoca antes de publicar, no pasa nada: la página web no cambia.',
    ],
  },
  {
    icon: ThListIcon,
    title: 'Cómo está organizado',
    items: [
      '"Editar las páginas" tiene los textos fijos de cada página: Quiénes somos, Recursos educativos y Visitar y contactarnos.',
      '"Subir contenido" tiene las cosas que se agregan una por una: noticias y eventos, recursos educativos, talleres, exhibiciones y artefactos.',
      'Cada taller tiene su nombre, tiempo, público, mediación, actividad y resultado. Los talleres se muestran en la página Recursos educativos, agrupados por tema.',
      'La sección Floriacha y Santucha está en "Editar las páginas", en la página Recursos educativos. Ahí se pone el enlace del video de YouTube y el texto que va arriba del video. La sección no aparece en la página web hasta que tenga un video o un texto.',
      'Al final de la página Quiénes somos hay una sección de video. Ahí se pone el título, la descripción y el enlace del video de YouTube. La sección no aparece en la página web hasta que tenga algo escrito o un video.',
      'Una exhibición es una lista de artefactos. Primero suba cada artefacto en "Artefactos". Después, en "Exhibiciones", elija qué artefactos van en cada exhibición y en qué orden.',
      'Una exhibición puede dividirse en secciones. Agréguelas en "Secciones" dentro de la exhibición y ordénelas arrastrándolas. Cada sección tiene un nombre y, si quiere, una descripción que aparece debajo del nombre. Después, en cada artefacto, elija su sección debajo del nombre de la exhibición.',
      'En la exhibición "Pinacoteca de Guillermo Guzmán Manzaneda" puede subir un PDF sobre su obra en "Documento sobre la obra" y escribir el nombre que se ve en la página. Aparece debajo de la descripción para descargarlo o abrirlo.',
      'Un artefacto puede tener varias fotos. La página web las muestra una tras otra, con flechas para pasarlas.',
      'Si quiere que un artefacto se vea solo como foto, marque "Ocultar el nombre en la página web". Igual debe escribir el nombre, porque sin nombre el artefacto no aparece.',
      '"Configuración del sitio" tiene la descripción de la página que muestran Google y las redes sociales. Casi nunca hace falta cambiarla.',
      'En "Configuración del sitio" también puede elegir la foto que se ve al enviar el enlace de cada página por WhatsApp o redes sociales. El enlace de una exhibición usa su propia foto de portada.',
    ],
  },
  {
    icon: AddIcon,
    title: 'Agregar una noticia, un evento o un recurso',
    numbered: true,
    items: [
      'En la lista de la izquierda, bajo "Subir contenido", haga clic en la sección que corresponde. Por ejemplo: "Noticias y eventos".',
      'Haga clic en el más (+) que está arriba de la lista.',
      'Llene el formulario. Debajo del nombre de cada campo se explica qué poner.',
      'Haga clic en el botón "Publicar".',
    ],
  },
  {
    icon: EditIcon,
    title: 'Cambiar algo que ya está publicado',
    intro:
      'La forma más fácil es desde "Presentation", porque ahí ve la página web mientras la cambia.',
    numbered: true,
    items: [
      'Haga clic en "Presentation", en la parte de arriba de la pantalla.',
      'Verá la página web. Busque lo que quiere cambiar y haga clic en ese texto.',
      'Se abre el formulario con ese texto. Cámbielo ahí. Verá el cambio en la página antes de publicarlo.',
      'Haga clic en el botón "Publicar" para que el cambio aparezca en la página web.',
    ],
    notes: [
      'También puede hacerlo sin "Presentation": busque la página o la noticia en la lista de la izquierda, haga clic en ella, cambie el texto y haga clic en "Publicar".',
      'Si cambió algo por error y todavía no publicó, haga clic en los tres puntos (…) al lado de "Publicar" y elija "Descartar cambios". Todo vuelve a como estaba.',
    ],
  },
  {
    icon: TranslateIcon,
    title: 'Idiomas',
    items: [
      'Cada texto tiene espacio para español, inglés y Wanka limay.',
      'Solo el español es obligatorio. Si deja vacío el inglés o el Wanka limay, la página web muestra el texto en español.',
    ],
    notes: [
      'Para traducir al Wanka limay: abra una página o una noticia y haga clic en la pestaña "Falta traducir al Wanka limay", arriba del formulario. Solo verá los textos que todavía no tienen traducción. Cuando termine, haga clic en "Publicar".',
    ],
  },
  {
    icon: ImageIcon,
    title: 'Fotos y archivos',
    items: [
      'Para subir una foto o un archivo, haga clic en "Subir" y elija el archivo en su computadora.',
      'También puede arrastrar el archivo desde su computadora y soltarlo en el recuadro.',
      'Para los recursos educativos, es mejor usar archivos PDF.',
    ],
  },
  {
    icon: TrashIcon,
    title: 'Quitar algo de la página web',
    items: [
      'Para que deje de aparecer sin perderlo: haga clic en los tres puntos (…) al lado de "Publicar" y elija "Despublicar". Puede volver a publicarlo cuando quiera.',
      'Para borrarlo para siempre: en el mismo menú, elija "Eliminar". Cuidado: esto no se puede deshacer.',
      'Las páginas de "Editar las páginas" no se pueden borrar.',
    ],
  },
]

export function UsageManual() {
  return (
    <Card height="fill" overflow="auto">
      <Container width={1} paddingX={4} paddingY={5}>
        <Stack gap={5}>
          <Stack gap={4}>
            <Heading size={2}>Instrucciones de uso</Heading>
            <Text size={2} muted>
              Esta guía explica cómo cambiar el contenido de la página web de la Casona Museo. Puede
              volver a leerla cuando quiera: siempre está arriba en la lista de la izquierda.
            </Text>
          </Stack>
          {SECTIONS.map(({icon: Icon, title, intro, items, numbered, notes}) => (
            <Card key={title} padding={4} radius={2} border>
              <Stack gap={4}>
                <Flex align="center" gap={3}>
                  <Text size={3}>
                    <Icon />
                  </Text>
                  <Heading size={1}>{title}</Heading>
                </Flex>
                {intro && <Text size={2}>{intro}</Text>}
                {items.map((item, index) => (
                  <Flex key={item} gap={2}>
                    <Box style={{flexShrink: 0}}>
                      <Text size={2}>{numbered ? `${index + 1}.` : '•'}</Text>
                    </Box>
                    <Text size={2}>{item}</Text>
                  </Flex>
                ))}
                {notes?.map((note) => (
                  <Text key={note} size={2} muted>
                    {note}
                  </Text>
                ))}
              </Stack>
            </Card>
          ))}
        </Stack>
      </Container>
    </Card>
  )
}
