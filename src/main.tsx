import {createRoot} from 'react-dom/client';
import {ensureFreshStudentDataEpoch} from './utils/resetLegacyStudentData.ts';
import App from './App.tsx';
import './index.css';

ensureFreshStudentDataEpoch();

createRoot(document.getElementById('root')!).render(<App />);
