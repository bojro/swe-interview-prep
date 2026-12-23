import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Plan from './pages/Plan.jsx';
import LeetCode from './pages/LeetCode.jsx';
import Ica from './pages/Ica.jsx';
import Rounds from './pages/Rounds.jsx';
import Behavioral from './pages/Behavioral.jsx';
import Design from './pages/Design.jsx';
import Systems from './pages/Systems.jsx';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Plan />} />
        <Route path="/leetcode" element={<LeetCode />} />
        <Route path="/ica" element={<Ica />} />
        <Route path="/rounds" element={<Rounds />} />
        <Route path="/drills" element={<Rounds />} />
        <Route path="/behavioral" element={<Behavioral />} />
        <Route path="/design" element={<Design />} />
        <Route path="/systems" element={<Systems />} />
        <Route path="*" element={<Plan />} />
      </Routes>
    </Layout>
  );
}
