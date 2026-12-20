import { Navigate, type RouteObject } from 'react-router';
import { Layout } from './layout';
import { Blog } from './pages/blog';
import { Contact } from './pages/contact';
import { Home } from './pages/home';
import { Portfolio } from './pages/portfolio/portfolio';
import { ImmersiveBoardGame } from './pages/portfolio/immersive-board-game';
import { ThreeDArt } from './pages/portfolio/three-d-art';
import { WordleLeague } from './pages/portfolio/wordle-league';

/** Read by the layout to set the browser tab. Titles are lower case in source:
    the tab is the one place the site's lower-case transform can't reach. */
export interface RouteHandle {
  title?: string;
}

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      // The contact form, where the about page was, so every "about" link on
      // the site still lands somewhere.
      { path: 'about', element: <Contact />, handle: { title: 'about kelly' } },
      {
        path: 'portfolio',
        handle: { title: 'projects' },
        children: [
          { index: true, element: <Portfolio /> },
          // Every project with a page of its own lives under its card.
          {
            path: 'wordle-league',
            element: <WordleLeague />,
            handle: { title: 'wordle league' },
          },
          {
            path: '3d-art',
            element: <ThreeDArt />,
            handle: { title: '3d art' },
          },
          {
            path: 'immersive-board-game',
            element: <ImmersiveBoardGame />,
            handle: { title: 'immersive board game prototype' },
          },
        ],
      },
      { path: 'blog', element: <Blog />, handle: { title: 'blog' } },

      // Where these pages used to live, for anything already linking there.
      {
        path: 'wordle-league',
        element: <Navigate to="/portfolio/wordle-league" replace />,
      },
      {
        path: '3d-art',
        element: <Navigate to="/portfolio/3d-art" replace />,
      },

      // Anything unrecognised lands on the desk rather than an empty page.
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
];
