import './TemplateSelector.css'
import templates from "./templates.json";
import {useEffect, useState} from "react";
import {getInitialIndex} from "./templateRouting";

const slides = templates.filter(t => t.name[0] != '_')

export type TemplateSelectorProps = {
    onChange(content: string): void;
}

export const TemplateSelector = ({onChange}: TemplateSelectorProps) => {
    const [selectedIndex, setSelectedIndex] = useState(() => getInitialIndex(location.pathname, slides.length));

    useEffect(() => {
        onChange(slides[selectedIndex].content);
    }, [selectedIndex, onChange])

    const userSelect = (index: number) => {
        history.pushState(index, "", `/${index}`);
        setSelectedIndex(index);
    }

    return (
        <ul className="template-selector">
            {slides.map((slide, index) => (
                slide.name[0] != '_'
                    ? (
                        <li key={index} className={index == selectedIndex ? "selected" : ""}>
                            <a href="#" onClick={() => userSelect(index)}>
                                {slide.name}
                            </a>
                        </li>)
                    : null
            ))}
        </ul>
    );
}