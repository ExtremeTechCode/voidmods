import heroWorkspaceImg from '../assets/images/hero_studio_workspace_1798445600198.jpg';
import projectLedgerImg from '../assets/images/project_ledger_ui_1798445599847.jpg';
import projectTransitImg from '../assets/images/project_transit_map_1798445601919.jpg';
import projectAudioImg from '../assets/images/project_audio_synth_1798445598571.jpg';
import projectEngineImg from '../assets/images/project_code_engine_1798445602009.jpg';
import projectReaderImg from '../assets/images/project_editorial_reader_1798445602467.jpg';
import type { ProjectImageKey } from '../types/portfolio';

export const HERO_IMAGE = heroWorkspaceImg;

export const PROJECT_IMAGES: Record<Exclude<ProjectImageKey, 'schematic'>, string> = {
  ledger: projectLedgerImg,
  transit: projectTransitImg,
  audio: projectAudioImg,
  engine: projectEngineImg,
  reader: projectReaderImg,
};
