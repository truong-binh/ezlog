import React from 'react';
import { Col,Row } from 'reactstrap';

import TagsInput from './TagsInput';

class TagsInputExample extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            tags: []
        }
    }
    handleChange = (value) => {
        // console.log('handleChange');
        this.setState({tags: value});
    }

    isValidFormat = value => {
        if (!value.includes('@')) {
            return false;
        }
        return true;
    }

    formatValue = value => {
        const length = value.length;
        const numberGroups = [];
        for (let i = length; i > 0; i -= 3) {
            let startPoint = i - 3;
            if (startPoint < 0) {
                startPoint = 0;
            }
            const numberGroup = value.slice(startPoint, i);
            numberGroups.unshift(numberGroup);
        }
        // console.log('formatNumberToReadableString', number, numberGroups);
        const formatedNumber = numberGroups.reduce((acc, numberGroup, index) => {
            if (index === 0) {
                return numberGroup;
            }
            else {
                return `${acc},${numberGroup}`;
            }
        });
        return formatedNumber;
    }

    render() {
        return (
        <div>
            <Row>
                <Col md={6}>
                    <TagsInput input={{value: this.state.tags, onChange:this.handleChange}}
                        isValidFormat={this.isValidFormat}
                        formatValue={this.formatValue}></TagsInput>
                </Col>
            </Row>
        </div>
        );
    }
}

export default TagsInputExample;