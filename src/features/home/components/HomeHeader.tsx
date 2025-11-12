import { useEffect, useRef } from "react";
import {
    Engine,
    Render,
    Runner,
    Bodies,
    Composite,
    Constraint,
    Mouse,
    MouseConstraint,
    World,
    Events,
    Body,
} from "matter-js";

const colors = [
    "#FF5733",
    "#FFC300",
    "#44CECD",
    "#581845",
    "#C70039",
    "#900C3F",
    "#FF33FF",
    "#33FF57",
];
const HomeHeader = () => {
    const sceneRef = useRef<HTMLDivElement>(null);
    const engineRef = useRef<Engine | null>(null);
    const renderRef = useRef<Render | null>(null);
    const runnerRef = useRef<Runner | null>(null);
    const barColor = "#4A4A4A";

    const initScene = () => {
        // Cleanup existing scene if any
        if (renderRef.current && engineRef.current && runnerRef.current) {
            Render.stop(renderRef.current);
            Runner.stop(runnerRef.current);
            World.clear(engineRef.current.world, false);
            Engine.clear(engineRef.current);

            if (
                renderRef.current.canvas &&
                renderRef.current.canvas.parentNode
            ) {
                renderRef.current.canvas.parentNode.removeChild(
                    renderRef.current.canvas
                );
            }
            renderRef.current.textures = {};
        }

        const engine = Engine.create();
        const world = engine.world;
        engineRef.current = engine;

        const width = window.innerWidth;
        const height = 300; // Adjust as needed or make it responsive

        // Maximum bar width
        const maxBarWidth = 800; // Maximum width for the bar (adjust as needed)

        // Create renderer
        const render = Render.create({
            element: sceneRef.current!,
            engine: engine,
            options: {
                width: width,
                height: height,
                background: "transparent", // Set background to transparent
                wireframes: false,
            },
        });
        renderRef.current = render;

        // Responsive dimensions
        const barMargin = 0; // Margin from the edges for the bar
        const barWidth = Math.min(width - 2 * barMargin, maxBarWidth);
        const barHeight = 10;
        const barX = width / 2;
        const barY = height * 0.08; // 8% from the top

        // Create static bar at the top with enhanced styling
        const bar = Bodies.rectangle(barX, barY, barWidth, barHeight, {
            isStatic: true,
            render: {
                fillStyle: "#4A4E4A", // Dark gray color for visibility
                strokeStyle: "#000000", // Black border
                lineWidth: 2,
            },
        });

        // Create letters as bodies and constraints
        const letters = "WORDOMIA".split("");
        const letterCount = letters.length;

        // Calculate max available width for letters (excluding margins)
        const letterAreaWidth = barWidth;

        // Determine optimal box size and spacing
        const maxBoxWidth = letterAreaWidth / (letterCount * 1.5); // Allow space between letters
        const minBoxWidth = 30; // Minimum box width
        const maxBoxWidthLimit = 80; // Maximum box width to prevent too large boxes
        const maxBoxHeight = 50; // 10% of canvas height
        const boxSize = Math.max(
            Math.min(maxBoxWidth, maxBoxWidthLimit, maxBoxHeight),
            minBoxWidth
        );

        // Recalculate letter spacing based on box size
        const totalLetterWidth = letterCount * boxSize;
        const remainingWidth = letterAreaWidth - totalLetterWidth;
        const maxLetterSpacing = innerWidth > 600 ? 30 : 10; // Maximum spacing between letters
        const calculatedLetterSpacing = remainingWidth / (letterCount - 1);
        const letterSpacing = Math.min(
            calculatedLetterSpacing,
            maxLetterSpacing
        );

        // Adjust total letter area if spacing is limited
        const adjustedTotalLetterWidth =
            totalLetterWidth + letterSpacing * (letterCount - 1);
        const startX = barX - adjustedTotalLetterWidth / 2;

        const letterBodies: Body[] = [];
        const constraints: Constraint[] = [];

        letters.forEach((letter, index) => {
            const xPosition =
                startX + boxSize / 2 + index * (boxSize + letterSpacing);
            const yPosition = barY + barHeight / 2 + boxSize / 2 + 20; // Position below the bar

            // Get the color for the current letter
            const color = colors[index % colors.length];

            // Create the body for the letter with enhanced styling
            const body = Bodies.rectangle(
                xPosition,
                yPosition,
                boxSize,
                boxSize,
                {
                    label: letter,
                    restitution: 0.9,
                    render: {
                        fillStyle: color, // Use the assigned color
                        strokeStyle: "#333333", // Dark border for visibility
                        lineWidth: 2,
                    },
                    chamfer: { radius: 10 }, // Rounded corners
                }
            );

            // Apply a small random initial velocity
            Body.setVelocity(body, {
                x: (Math.random() - 0.5) * 2,
                y: (Math.random() - 0.5) * 2,
            });

            // Apply a small random initial angular velocity
            Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.05);

            // Calculate the length of the constraint (distance between bar and letter)
            const constraintLength = yPosition - (barY + barHeight / 2) + 20;

            // Create a constraint (thread) connecting the letter to the bar with enhanced styling
            const constraint = Constraint.create({
                bodyA: bar,
                pointA: { x: xPosition - bar.position.x, y: barHeight / 2 },
                bodyB: body,
                pointB: { x: 0, y: -boxSize / 2 },
                length: constraintLength,
                stiffness: 0.05,
                damping: 0.05,
                render: {
                    type: "line",
                    anchors: false,
                    lineWidth: 2,
                    strokeStyle: "#4A4A4A", // Dark gray for visibility
                },
            });

            Composite.add(world, [body, constraint]);

            letterBodies.push(body);
            constraints.push(constraint);
        });

        // Add the bar to the world
        Composite.add(world, [bar]);

        // Add mouse control
        const mouse = Mouse.create(render.canvas);
        const mouseConstraint = MouseConstraint.create(engine, {
            mouse: mouse,
            constraint: {
                stiffness: 0.2,
                render: {
                    visible: false,
                },
            },
        });

        Composite.add(world, mouseConstraint);

        render.mouse = mouse;

        // Run the renderer
        Render.run(render);

        // Create runner and run the engine
        const runner = Runner.create();
        Runner.run(runner, engine);
        runnerRef.current = runner;

        // Custom rendering for enhanced visuals
        Events.on(render, "afterRender", function () {
            const context = render.context;

            // Clear the canvas (necessary if background is transparent)
            context.clearRect(
                0,
                0,
                render.options.width || 0,
                render.options.height || 0
            );

            // Draw the bar with a gradient
            const barGradient = context.createLinearGradient(
                bar.position.x - barWidth / 2,
                bar.position.y - barHeight / 2,
                bar.position.x - barWidth / 2,
                bar.position.y + barHeight / 2
            );
            barGradient.addColorStop(0, barColor);
            barGradient.addColorStop(1, "#2A2A2A");

            context.fillStyle = barGradient;
            context.fillRect(
                bar.position.x - barWidth / 2,
                bar.position.y - barHeight / 2,
                barWidth,
                barHeight
            );

            // Draw the strings with custom styles
            constraints.forEach((constraint) => {
                const { bodyA, bodyB, pointA, pointB } = constraint;
                if (!bodyA || !bodyB) return;
                const startPoint = {
                    x: bodyA.position.x + pointA.x,
                    y: bodyA.position.y + pointA.y,
                };
                const endPoint = {
                    x: bodyB.position.x + pointB.x,
                    y: bodyB.position.y + pointB.y,
                };

                context.beginPath();
                context.moveTo(startPoint.x, startPoint.y);
                context.lineTo(endPoint.x, endPoint.y);
                context.lineWidth = 2;
                context.strokeStyle = "#4A4A4A"; // Dark gray
                context.setLineDash([5, 5]); // Dashed line
                context.stroke();
                context.setLineDash([]); // Reset dash
            });

            // Render letters and boxes with enhancements
            letterBodies.forEach((body) => {
                const { x, y } = body.position;
                const angle = body.angle;
                const letter = body.label;

                context.save();
                context.translate(x, y);
                context.rotate(angle);

                // Use the body's fillStyle for the box color
                const boxColor = body.render.fillStyle;

                // Draw box with gradient
                const boxGradient = context.createLinearGradient(
                    -boxSize / 2,
                    -boxSize / 2,
                    boxSize / 2,
                    boxSize / 2
                );
                boxGradient.addColorStop(0, boxColor || "red");
                boxGradient.addColorStop(
                    1,
                    lightenColor(boxColor || "red", 20)
                ); // Lighten the color for gradient effect

                context.fillStyle = boxGradient;
                context.strokeStyle = "#333333";
                context.lineWidth = 2;
                context.beginPath();
                roundRect(
                    context,
                    -boxSize / 2,
                    -boxSize / 2,
                    boxSize,
                    boxSize,
                    10
                ); // Rounded corners
                context.fill();
                context.stroke();

                // Draw letter
                const fontSize = Math.max(boxSize * 0.7, 16); // 70% of box size, minimum 16px
                context.font = `bold ${fontSize}px Arial`;
                context.fillStyle = "#FFFFFF"; // White text color for contrast
                context.textAlign = "center";
                context.textBaseline = "middle";
                context.fillText(letter, 0, 0);

                context.restore();
            });
        });

        // Helper function to lighten the color
        function lightenColor(color: string, percent: number) {
            const num = parseInt(color.replace("#", ""), 16),
                amt = Math.round(2.55 * percent),
                R = (num >> 16) + amt,
                G = ((num >> 8) & 0x00ff) + amt,
                B = (num & 0x0000ff) + amt;
            return (
                "#" +
                (
                    0x1000000 +
                    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
                    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
                    (B < 255 ? (B < 1 ? 0 : B) : 255)
                )
                    .toString(16)
                    .slice(1)
                    .toUpperCase()
            );
        }

        // Helper function to draw rounded rectangles (for older browsers)
        function roundRect(
            ctx: CanvasRenderingContext2D,
            x: number,
            y: number,
            width: number,
            height: number,
            radius: number
        ) {
            if (width < 2 * radius) radius = width / 2;
            if (height < 2 * radius) radius = height / 2;
            ctx.beginPath();
            ctx.moveTo(x + radius, y);
            ctx.arcTo(x + width, y, x + width, y + height, radius);
            ctx.arcTo(x + width, y + height, x, y + height, radius);
            ctx.arcTo(x, y + height, x, y, radius);
            ctx.arcTo(x, y, x + width, y, radius);
            ctx.closePath();
        }
    };

    useEffect(() => {
        initScene();

        let resizeTimeout: NodeJS.Timeout;

        const handleResize = () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                initScene();
            }, 100);
        };

        window.addEventListener("resize", handleResize);

        // Cleanup on unmount
        return () => {
            if (renderRef.current && engineRef.current && runnerRef.current) {
                Render.stop(renderRef.current);
                Runner.stop(runnerRef.current);
                World.clear(engineRef.current.world, false);
                Engine.clear(engineRef.current);

                if (
                    renderRef.current.canvas &&
                    renderRef.current.canvas.parentNode
                ) {
                    renderRef.current.canvas.parentNode.removeChild(
                        renderRef.current.canvas
                    );
                }
                renderRef.current.textures = {};
            }
            window.removeEventListener("resize", handleResize);
        };
    }, [barColor]);

    return (
        <header className="flex absolute top-0 left-0 z-50 flex-col gap-3 items-center w-full pointer-events-none">
            <div ref={sceneRef} className="pointer-events-auto" />
        </header>
    );
};

export default HomeHeader;
