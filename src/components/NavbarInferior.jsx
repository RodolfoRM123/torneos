import { MdHome, MdCalendarToday, MdEmojiEvents, MdPlayCircleFilled, MdInsertChart } from 'react-icons/md';


export default function NavbarInferior({setTableroGeneral,onVerTablero,setVerTableros}) {
  return (
    <>
      <nav className="fixed bottom-20 w-full z-0">
        
        
      </nav>
      <nav className="fixed bottom-0 w-full bg-white border-t shadow-lg z-50">
        <div className="flex justify-around py-2 text-xs text-gray-600">
          
          <button className="flex flex-col items-center">
            
            
          </button>
          <button className="flex flex-col items-center">
            
            
          </button>
          <button className="flex flex-col items-center">
            
            
          </button>
          <button className="flex flex-col items-center">
            
            
          </button>
          <button className="flex flex-col items-center"
          onClick={() => {setTableroGeneral(true); onVerTablero(); setVerTableros(false)}}>
            <MdInsertChart className="h-5 w-5 mb-1" />
            Estadísticas generales
          </button>
        </div>
      </nav>
    </>
  );
}
