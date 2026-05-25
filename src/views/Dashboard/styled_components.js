import React from 'react';
import { Card } from 'reactstrap';
import styled from 'styled-components';



export const WidgetContainer= styled(({...rest}) => <Card className='bg-primary text-white' {...rest} />)`
    text-align: center;
    padding: 1rem;
    position: relative;
    box-shadow: 0 0 0 transparent;
    border-width: 1px;
    animate: bounce;
    animate-duration: 2s;
`;

export const WidgetCircle = styled.div`
    width: 54px;
    height: 54px;
    margin: 0 auto;
    position: relative;
    overflow: hidden;
    display: flex;
    align-content: center;
    align-items: center;
    border-radius: 50% !important;

    i {
        margin: 0 auto;
        font-size: 1.7rem;
        position: relative;
        z-index: 5;
        speak: none;
        line-height: 1;
        -webkit-font-smoothing: antialiased;
        padding: 0.9rem;
        text-align: center;
    }
`;

export const WidgetIconWrapperBg = styled.div`
    position: absolute;
    height: 100%;
    width: 100%;
    z-index: 3;
    background-color: #fff !important;

    ${({opacity}) => {
        return `opacity: ${opacity/10} !important`;
    }}
`;
export const WidgetNumber = styled.div`
    font-weight: 700;
    font-size: 2.5rem;
    display: block;
    line-height: 1;
    margin: 1rem auto;
`;

export const WidgetSubheading = styled.div`
    margin-top: -.5rem;
    display: block;
    opacity: .6;
`;

export const WidgetDescription = styled.div`
    margin: 1rem 0 0;
`;