import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface InteractiveFamilyTreeProps {
  children: React.ReactNode;
  width?: number;
  height?: number;
}

export function InteractiveFamilyTree({ children, width = 2400, height = 1400 }: InteractiveFamilyTreeProps) {
  return (
    <TransformWrapper
      initialScale={0.8}
      minScale={0.3}
      maxScale={2.5}
      centerOnInit={false}
      initialPositionX={0}
      initialPositionY={0}
      wheel={{ step: 0.08 }}
      doubleClick={{ mode: 'zoomIn' }}
      limitToBounds={false}
      alignmentAnimation={{ disabled: false }}
    >
      {({ zoomIn, zoomOut, resetTransform, centerView }) => (
        <div className="relative">
          {/* Control Panel */}
          <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 bg-gradient-to-b from-sky-100 via-amber-50 to-green-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 backdrop-blur-sm rounded-xl p-2 shadow-lg border-2 border-primary-200 dark:border-primary-800">
            <Button
              onClick={() => zoomIn()}
              size="icon"
              variant="outline"
              className="h-10 w-10 hover:bg-primary-50 dark:hover:bg-primary-900 hover:border-primary-400 transition-all"
              title="Zoom In"
            >
              <ZoomIn className="h-5 w-5 text-primary-700 dark:text-primary-300" />
            </Button>
            <Button
              onClick={() => zoomOut()}
              size="icon"
              variant="outline"
              className="h-10 w-10 hover:bg-primary-50 dark:hover:bg-primary-900 hover:border-primary-400 transition-all"
              title="Zoom Out"
            >
              <ZoomOut className="h-5 w-5 text-primary-700 dark:text-primary-300" />
            </Button>
            <Button
              onClick={() => {
                resetTransform();
                setTimeout(() => centerView(0.8, 0), 100);
              }}
              size="icon"
              variant="outline"
              className="h-10 w-10 hover:bg-primary-50 dark:hover:bg-primary-900 hover:border-primary-400 transition-all"
              title="Reset View"
            >
              <RotateCcw className="h-5 w-5 text-primary-700 dark:text-primary-300" />
            </Button>
            <Button
              onClick={() => centerView(0.8, 0)}
              size="icon"
              variant="outline"
              className="h-10 w-10 hover:bg-primary-50 dark:hover:bg-primary-900 hover:border-primary-400 transition-all"
              title="Position at Top"
            >
              <Maximize2 className="h-5 w-5 text-primary-700 dark:text-primary-300" />
            </Button>
          </div>

          {/* Hint Text */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 bg-gradient-to-b from-sky-100 via-amber-50 to-green-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 backdrop-blur-sm rounded-full px-6 py-2 shadow-lg border-2 border-primary-200 dark:border-primary-800">
            <p className="text-xs text-primary-700 dark:text-primary-300">
              🖱️ Drag to pan • 🔍 Scroll to zoom • 👆 Double-click to zoom in
            </p>
          </div>

          {/* Zoomable Content */}
          <TransformComponent
            wrapperClass="!w-full !h-full"
            contentClass="!w-full !h-full"
          >
            {children}
          </TransformComponent>
        </div>
      )}
    </TransformWrapper>
  );
}

