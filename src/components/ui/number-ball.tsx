
import { Button } from '@/components/ui/button';

interface NumberBallProps {
    number: number;
    onClick?: (number: number) => void;
    isSelected?: boolean;
}

export const NumberBall = ({ number, onClick, isSelected = false }: NumberBallProps) => {
    
    const getColor = () => {
        if ([0, 5].includes(number)) return 'from-red-500 to-violet-500';
        if (number % 2 === 0) return 'from-red-400 to-red-600';
        return 'from-green-400 to-green-600';
    };
    
    const getInnerColor = () => {
        if (number === 0) return 'bg-violet-500';
        if (number === 5) return 'bg-green-500';
        return 'bg-transparent';
    }
    
    const innerContent = () => {
        if ([0, 5].includes(number)) {
             return(
                 <div className="relative w-full h-full">
                    <div className="absolute inset-0 bg-red-500 transform -skew-x-12"></div>
                    <div className="absolute inset-0 bg-green-500 transform skew-x-12"></div>
                    {number === 0 && <div className="absolute inset-0 bg-violet-500"></div>}
                 </div>
             )
        }
        return null;
    }


    return (
        <Button 
            variant="secondary"
            className={`w-14 h-14 rounded-full p-0 relative overflow-hidden border-2 shadow-lg transition-all duration-200 ${isSelected ? 'ring-2 ring-offset-2 ring-yellow-400 border-yellow-400' : 'border-background/50'}`}
            onClick={() => onClick?.(number)}
        >
            <div className={`absolute inset-0 bg-gradient-to-b ${getColor()}`}></div>

            <div className="relative w-12 h-12 bg-card/70 rounded-full flex items-center justify-center overflow-hidden">
                 { number === 0 && <div className="absolute w-full h-full bg-gradient-to-br from-red-500 to-violet-500"></div> }
                 { number === 5 && <div className="absolute w-full h-full bg-gradient-to-br from-green-500 to-violet-500"></div> }
                 <span className="relative text-xl font-bold text-white" style={{textShadow: '0 1px 2px rgba(0,0,0,0.5)'}}>{number}</span>
            </div>
             { number === 9 && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-10 h-10 text-white opacity-80" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14.467 5.333c-1.854 0-3.359 1.505-3.359 3.359v.596c-2.327-.22-4.103-2.22-4.103-4.621 0-2.548 2.06-4.608 4.608-4.608s4.608 2.06 4.608 4.608c0 .295-.03.582-.085.86.398-.24.847-.384 1.331-.384 1.48 0 2.68 1.199 2.68 2.68s-1.2 2.68-2.68 2.68c-.015 0-.03 0-.044-.001.21 1.255.8 2.36 1.67 3.197.973.938 1.446 2.31 1.446 3.619 0 2.21-1.79 4-4 4s-4-1.79-4-4c0-1.802 1.192-3.333 2.8-3.819-1.22-1.084-2.02-2.62-2.21-4.322-1.488.423-2.59 1.782-2.59 3.38v.596c0 1.854-1.505 3.359-3.359 3.359S0 14.495 0 12.64s1.505-3.359 3.359-3.359h.596c.22-2.327 2.22-4.103 4.621-4.103 2.548 0 4.608 2.06 4.608 4.608 0 .295-.03.582-.085.86.398-.24.847-.384 1.331-.384 1.48 0 2.68 1.199 2.68 2.68s-1.2 2.68-2.68 2.68c-.015 0-.03 0-.044-.001.21 1.255.8 2.36 1.67 3.197.973.938 1.446 2.31 1.446 3.619 0 .973-.347 1.854-.93 2.56.452.126.924.19 1.41.19 2.21 0 4-1.79 4-4s-1.79-4-4-4c-1.802 0-3.333 1.192-3.819 2.8-1.084-1.22-1.62-2.8-1.62-4.44v-.596z"/>
                    </svg>
                </div>
             )}
        </Button>
    )
}
